import { describe, expect, it } from "bun:test";
import { createServer } from "node:http";
import WebSocket, { WebSocketServer } from "ws";
import { NativeWebSocketProxy, resolveNativeWebSocketOrigin } from "./native-websocket-proxy.js";

describe("NativeWebSocketProxy", () => {
  it.each([
    ["https://azure-stage.dev.ardor.cloud", "wss://azure-stage.dev.ardor.cloud"],
    ["https://console.ardor.cloud", "wss://console.ardor.cloud"],
    ["https://ard-1.azure-stage.dev.ardor.cloud", "wss://ard-1.azure-stage.dev.ardor.cloud"],
    ["https://ard-3344.azure-stage.dev.ardor.cloud", "wss://ard-3344.azure-stage.dev.ardor.cloud"],
  ])("resolves %s to %s and starts the relay", async (apiOrigin, webSocketOrigin) => {
    expect(resolveNativeWebSocketOrigin(apiOrigin)).toBe(webSocketOrigin);
    const proxy = new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin,
      port: 0,
    });
    try {
      await proxy.start();
      expect(proxy.port).toBeGreaterThan(0);
    } finally {
      await proxy.stop();
    }
  });

  it.each([
    "http://ard-3344.azure-stage.dev.ardor.cloud",
    "https://ard-0.azure-stage.dev.ardor.cloud",
    "https://ard-3344.azure-stage.dev.ardor.cloud.evil.test",
    "https://evil.test/ard-3344.azure-stage.dev.ardor.cloud",
    "https://ard-3344.azure-stage.dev.ardor.cloud:8443",
    "https://user@ard-3344.azure-stage.dev.ardor.cloud",
    "https://ard-3344-extra.azure-stage.dev.ardor.cloud",
    "https://ard-3344.azure-stage.dev.ardor.cloud/path",
    "https://ard-3344.azure-stage.dev.ardor.cloud?redirect=evil.test",
    "",
  ])("rejects an unsupported API origin %s before listening", (apiOrigin) => {
    expect(() => new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin,
      port: 0,
    })).toThrow("Unsupported native API origin");
  });

  it("forwards a channel path and its ticket subprotocol with the API origin", async () => {
    const observed: { origin?: string; cookie?: string; url?: string; protocols?: string } = {};
    const upstream = new WebSocketServer({
      host: "127.0.0.1",
      port: 0,
      handleProtocols: (protocols) => (protocols.has("ardor-realtime.v1") ? "ardor-realtime.v1" : false),
    });
    await new Promise<void>((resolve) => upstream.once("listening", () => resolve()));
    const upstreamAddress = upstream.address();
    if (!upstreamAddress || typeof upstreamAddress === "string") {
      throw new Error("The upstream test server did not expose a port");
    }
    upstream.on("connection", (socket, request) => {
      observed.origin = request.headers.origin;
      observed.cookie = request.headers.cookie;
      observed.url = request.url;
      observed.protocols = request.headers["sec-websocket-protocol"];
      socket.on("message", (message) => socket.send(message));
    });
    const proxy = new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin: `http://127.0.0.1:${upstreamAddress.port}`,
      port: 0,
      webSocketOrigin: `ws://127.0.0.1:${upstreamAddress.port}`,
    });
    await proxy.start();

    const client = new WebSocket(
      `ws://127.0.0.1:${proxy.port}/cerebrum-native/app-server/thread-1?workspace=ignored`,
      ["ardor-realtime.v1", "ardor-ticket.test-ticket"],
      { headers: { Origin: "ardor://app" } },
    );
    const reply = new Promise<string>((resolve, reject) => {
      client.once("message", (message) => resolve(message.toString()));
      client.once("error", reject);
    });
    await new Promise<void>((resolve, reject) => {
      client.once("open", () => resolve());
      client.once("error", reject);
    });
    client.send(JSON.stringify({ type: "ping" }));

    expect(await reply).toBe(JSON.stringify({ type: "ping" }));
    expect(client.protocol).toBe("ardor-realtime.v1");
    expect(observed).toEqual({
      origin: `http://127.0.0.1:${upstreamAddress.port}`,
      cookie: undefined,
      url: "/cerebrum-native/app-server/thread-1",
      protocols: "ardor-realtime.v1,ardor-ticket.test-ticket",
    });

    client.close();
    await proxy.stop();
    await new Promise<void>((resolve) => upstream.close(() => resolve()));
  });

  it("refuses a path outside the gateway and a socket without the channel subprotocol", async () => {
    const proxy = new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin: "https://azure-stage.dev.ardor.cloud",
      port: 0,
    });
    await proxy.start();
    try {
      const channel = ["ardor-realtime.v1", "ardor-ticket.ticket"];
      for (const [path, protocols] of [
        ["/cerebrum-native/app-server/thread-1", []],
        ["/artifact-api/v1/documents/document-1/sync", channel],
        ["/", channel],
      ] as const) {
        const client = new WebSocket(`ws://127.0.0.1:${proxy.port}${path}`, [...protocols], {
          headers: { Origin: "ardor://app" },
        });
        client.on("error", () => {});
        const code = await new Promise<number>((resolve) => client.once("close", (closed) => resolve(closed)));
        expect(code).toBe(1008);
      }
    } finally {
      await proxy.stop();
    }
  });

  it("handles an abnormal local disconnect without throwing", async () => {
    const upstream = new WebSocketServer({ host: "127.0.0.1", port: 0 });
    await new Promise<void>((resolve) => upstream.once("listening", resolve));
    const address = upstream.address();
    if (!address || typeof address === "string") throw new Error("Upstream port unavailable");

    const upstreamClosed = new Promise<number>((resolve) => {
      upstream.once("connection", (socket) => {
        socket.once("close", (code) => resolve(code));
        socket.send("ready");
      });
    });
    const proxy = new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin: `http://127.0.0.1:${address.port}`,
      port: 0,
      webSocketOrigin: `ws://127.0.0.1:${address.port}`,
    });
    await proxy.start();
    const client = new WebSocket(
      `ws://127.0.0.1:${proxy.port}/cerebrum-native/app-server/thread-1`,
      ["ardor-realtime.v1", "ardor-ticket.test-ticket"],
      { headers: { Origin: "ardor://app" } },
    );
    await new Promise<void>((resolve) => client.once("open", resolve));
    await new Promise<void>((resolve) => client.once("message", resolve));

    client.terminate();
    expect(await upstreamClosed).toBe(1006);

    await proxy.stop();
    await new Promise<void>((resolve) => upstream.close(() => resolve()));
  });

  it("closes the local client when the upstream rejects the WebSocket upgrade", async () => {
    const upstream = createServer();
    let upstreamSocket: import("node:net").Socket | undefined;
    upstream.on("upgrade", (_request, socket) => {
      upstreamSocket = socket;
      socket.write(
        "HTTP/1.1 502 Bad Gateway\r\nConnection: keep-alive\r\nTransfer-Encoding: chunked\r\nContent-Type: text/plain\r\n\r\n",
      );
    });
    await new Promise<void>((resolve) => upstream.listen(0, "127.0.0.1", resolve));
    const upstreamAddress = upstream.address();
    if (!upstreamAddress || typeof upstreamAddress === "string") {
      throw new Error("The upstream test server did not expose a port");
    }

    const proxy = new NativeWebSocketProxy({
      allowedOrigin: "ardor://app",
      apiOrigin: `http://127.0.0.1:${upstreamAddress.port}`,
      port: 0,
      webSocketOrigin: `ws://127.0.0.1:${upstreamAddress.port}`,
    });
    let client: WebSocket | undefined;

    try {
      await proxy.start();
      client = new WebSocket(
        `ws://127.0.0.1:${proxy.port}/cerebrum-native/app-server/thread-1`,
        ["ardor-realtime.v1", "ardor-ticket.test-ticket"],
        { headers: { Origin: "ardor://app" } },
      );
      client.on("error", () => {});
      await new Promise<void>((resolve, reject) => {
        client?.once("open", resolve);
        client?.once("error", reject);
      });
      client.send(JSON.stringify({ id: 1, method: "initialize", params: {} }));

      const closeResult = await new Promise<{ code: number; reason: string } | null>((resolve) => {
        const timeout = setTimeout(() => resolve(null), 1000);
        client?.once("close", (code, reason) => {
          clearTimeout(timeout);
          resolve({ code, reason: reason.toString() });
        });
      });

      expect(closeResult).toEqual({
        code: 1011,
        reason: "Native app-server upstream rejected connection",
      });
    } finally {
      client?.terminate();
      upstreamSocket?.destroy();
      await proxy.stop();
      await new Promise<void>((resolve) => upstream.close(() => resolve()));
    }
  });
});
