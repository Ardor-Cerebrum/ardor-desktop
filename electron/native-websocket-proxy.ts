import type { IncomingMessage } from "node:http";
import WebSocket, { WebSocketServer, type RawData } from "ws";

export const NATIVE_WEBSOCKET_PROXY_HOST = "127.0.0.1";
export const NATIVE_WEBSOCKET_PROXY_PORT = 17632;
export const NATIVE_WEBSOCKET_PROXY_PATH = "/cerebrum-native/app-server";

const STAGE_API_ORIGIN = "https://azure-stage.dev.ardor.cloud";
const PRODUCTION_API_ORIGIN = "https://console.ardor.cloud";
const STAGE_WEBSOCKET_ORIGIN = "wss://azure-stage.dev.ardor.cloud";
const PRODUCTION_WEBSOCKET_ORIGIN = "wss://console.ardor.cloud";
const FEATURE_STAGE_API_ORIGIN = /^https:\/\/ard-[1-9]\d*\.azure-stage\.dev\.ardor\.cloud$/;
const NATIVE_QUERY_VALUE = /^[A-Za-z0-9_-]{1,256}$/;
const CHANNEL_PATH = /^\/cerebrum-native\/app-server\/[A-Za-z0-9_-]{1,128}\/(live|saved|tile-apps)$/;
const CHANNEL_PROTOCOL = "ardor-realtime.v1";

export interface NativeWebSocketProxyOptions {
  apiOrigin: string;
  getCookieHeader: () => Promise<string>;
  allowedOrigin: string;
  webSocketOrigin?: string;
  host?: string;
  port?: number;
}

interface NativeCookieStore {
  get(filter: { url: string }): Promise<Array<{ name: string; value: string }>>;
}

export async function getNativeWebSocketCookieHeader(apiOrigin: string, cookieStore: NativeCookieStore): Promise<string> {
  const cookieUrl = new URL(NATIVE_WEBSOCKET_PROXY_PATH, apiOrigin).toString();
  const cookies = await cookieStore.get({ url: cookieUrl });
  return cookies.map(({ name, value }) => `${name}=${value}`).join("; ");
}

export class NativeWebSocketProxy {
  readonly #apiOrigin: string;
  readonly #getCookieHeader: () => Promise<string>;
  readonly #allowedOrigin: string;
  readonly #host: string;
  readonly #port: number;
  readonly #webSocketOrigin: string;
  readonly #server: WebSocketServer;
  #startPromise: Promise<void> | undefined;
  #isStarted = false;

  constructor(options: NativeWebSocketProxyOptions) {
    this.#apiOrigin = options.apiOrigin;
    this.#getCookieHeader = options.getCookieHeader;
    this.#allowedOrigin = options.allowedOrigin;
    this.#host = options.host ?? NATIVE_WEBSOCKET_PROXY_HOST;
    this.#port = options.port ?? NATIVE_WEBSOCKET_PROXY_PORT;
    this.#webSocketOrigin = options.webSocketOrigin ?? resolveNativeWebSocketOrigin(options.apiOrigin);
    this.#server = new WebSocketServer({
      host: this.#host,
      port: this.#port,
      verifyClient: ({ origin }: { origin: string }) => origin === this.#allowedOrigin,
      handleProtocols: (protocols) => (protocols.has(CHANNEL_PROTOCOL) ? CHANNEL_PROTOCOL : false),
    });
    this.#server.on("connection", (client, request) => {
      void this.#proxyConnection(client, request);
    });
  }

  get port(): number {
    const address = this.#server.address();
    return typeof address === "object" && address ? address.port : this.#port;
  }

  start(): Promise<void> {
    if (this.#startPromise) {
      return this.#startPromise;
    }

    this.#startPromise = new Promise<void>((resolve, reject) => {
      const handleListening = () => {
        this.#server.off("error", handleError);
        this.#isStarted = true;
        resolve();
      };
      const handleError = (error: Error) => {
        this.#server.off("listening", handleListening);
        reject(error);
      };
      this.#server.once("listening", handleListening);
      this.#server.once("error", handleError);
    });
    return this.#startPromise;
  }

  async stop(): Promise<void> {
    for (const client of this.#server.clients) {
      client.close(1001, "Desktop is shutting down");
    }
    if (!this.#isStarted) {
      return;
    }
    await new Promise<void>((resolve) => {
      this.#server.close(() => resolve());
    });
    this.#isStarted = false;
  }

  #remoteUrl(request: URL): string {
    const query = request.searchParams;
    const upstream = new URL(`${this.#webSocketOrigin}${NATIVE_WEBSOCKET_PROXY_PATH}`);
    const safeQuery = new URLSearchParams();
    for (const key of ["thread", "workspace", "draft"]) {
      const value = query.get(key);
      if (value && NATIVE_QUERY_VALUE.test(value)) {
        safeQuery.set(key, value);
      }
    }
    if (query.get("mode") === "live") {
      safeQuery.set("mode", "live");
    }
    upstream.search = safeQuery.toString();
    return upstream.toString();
  }

  async #openWithCookie(client: WebSocket, url: URL): Promise<WebSocket | undefined> {
    let cookieHeader: string;
    try {
      cookieHeader = await this.#getCookieHeader();
    } catch (error) {
      client.close(1011, "Could not read the desktop session");
      console.error("Native WebSocket proxy could not read session cookies", error);
      return undefined;
    }
    return new WebSocket(this.#remoteUrl(url), {
      headers: {
        ...(cookieHeader ? { Cookie: cookieHeader } : {}),
        Origin: this.#apiOrigin,
      },
    });
  }

  async #proxyConnection(client: WebSocket, request: IncomingMessage): Promise<void> {
    const url = new URL(request.url ?? NATIVE_WEBSOCKET_PROXY_PATH, "ws://127.0.0.1");
    const channel = CHANNEL_PATH.test(url.pathname);
    if (!channel && url.pathname !== NATIVE_WEBSOCKET_PROXY_PATH) {
      client.close(1008, "Unsupported native socket path");
      return;
    }
    const remote = channel
      ? new WebSocket(`${this.#webSocketOrigin}${url.pathname}`, offeredProtocols(request), {
          headers: { Origin: this.#apiOrigin },
        })
      : await this.#openWithCookie(client, url);
    if (!remote) return;
    const pendingMessages: Array<{ data: RawData; isBinary: boolean }> = [];

    client.on("message", (data, isBinary) => {
      if (remote.readyState === WebSocket.OPEN) {
        remote.send(data, { binary: isBinary });
      } else if (remote.readyState === WebSocket.CONNECTING) {
        pendingMessages.push({ data, isBinary });
      }
    });
    client.on("close", (code, reason) => {
      pendingMessages.length = 0;
      forwardClose(remote, code, reason);
    });
    client.on("error", () => remote.terminate());

    remote.on("open", () => {
      for (const message of pendingMessages) {
        remote.send(message.data, { binary: message.isBinary });
      }
      pendingMessages.length = 0;
    });
    remote.on("message", (data, isBinary) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(data, { binary: isBinary });
      }
    });
    remote.on("close", (code, reason) => {
      forwardClose(client, code, reason);
    });
    remote.on("error", (error) => {
      console.error("Native WebSocket proxy upstream failed", error.message);
      if (client.readyState === WebSocket.OPEN || client.readyState === WebSocket.CONNECTING) {
        client.close(1011, "Native app-server connection failed");
      }
    });
    remote.on("unexpected-response", (_request, response) => {
      console.error(
        "Native WebSocket proxy upstream response",
        response.statusCode,
        response.headers["content-type"] ?? "",
      );
      if (client.readyState === WebSocket.OPEN || client.readyState === WebSocket.CONNECTING) {
        client.close(1011, "Native app-server upstream rejected connection");
      }
      response.destroy();
    });
  }
}

function offeredProtocols(request: IncomingMessage): string[] {
  return (request.headers["sec-websocket-protocol"] ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

function forwardClose(socket: WebSocket, code: number, reason: Buffer): void {
  if (socket.readyState === WebSocket.CONNECTING || code === 1006 || code === 1015) {
    socket.terminate();
    return;
  }
  if (socket.readyState !== WebSocket.OPEN) return;
  if (code === 1005) {
    socket.close();
    return;
  }
  socket.close(code, reason);
}

export function resolveNativeWebSocketOrigin(apiOrigin: string): string {
  switch (apiOrigin) {
    case STAGE_API_ORIGIN:
      return STAGE_WEBSOCKET_ORIGIN;
    case PRODUCTION_API_ORIGIN:
      return PRODUCTION_WEBSOCKET_ORIGIN;
    default:
      // NOTE(ARD-3344): Feature packages must initialize the relay before opening their window.
      if (FEATURE_STAGE_API_ORIGIN.test(apiOrigin)) {
        return apiOrigin.replace("https:", "wss:");
      }
      throw new Error(`Unsupported native API origin for the desktop WebSocket relay: ${apiOrigin}`);
  }
}
