import { createHash, randomUUID } from "node:crypto";
import { createServer, type Server, type ServerResponse } from "node:http";

import {
  DESKTOP_AUTH_CALLBACK_URL,
  DesktopAuthCallbackStore,
  type DesktopAuthCallbackStoreOptions,
  type PendingAuthCallback,
} from "./callback-store";
import {
  FOCUS_SCRIPT_SOURCE,
  renderAuthCallbackPage,
  renderAuthFocusPage,
  renderConnectorCallbackPage,
} from "./callback-page";
import type { DesktopConnectorResult, DesktopConnectorStatus } from "../bridge-contract";
import { DESKTOP_CONNECTOR_CALLBACK_URL, DesktopConnectorCallbackStore } from "./connector-callback-store";

// NOTE: The focus page runs one inline script; the browser may run it only if the header names its hash.
const FOCUS_SCRIPT_HASH = `sha256-${createHash("sha256").update(FOCUS_SCRIPT_SOURCE).digest("base64")}`;
const DESKTOP_AUTH_FOCUS_URL = "http://127.0.0.1:17631/auth/focus";
// NOTE(ARD-4267): The browser is sent here after a connector return, so the provider's code leaves its address and history.
const DESKTOP_CONNECTOR_DONE_URL = "http://127.0.0.1:17631/connector/done";
const DEFAULT_CALLBACK_PORT = Number(new URL(DESKTOP_AUTH_CALLBACK_URL).port);
const DEFAULT_FOCUS_TOKEN_TTL_MS = 600_000;

interface FocusGrant {
  token: string;
  expiresAt: number;
}

export interface DesktopAuthCallbackServerOptions extends DesktopAuthCallbackStoreOptions {
  onFocus?: () => boolean | void;
  focusTokenTtlMs?: number;
  listenPort?: number;
}

export interface DesktopAuthCallbackStatus {
  callbackUrl: string;
  listening: boolean;
  error: string | null;
}

export class DesktopAuthCallbackServer {
  private server: Server | undefined;
  private startPromise: Promise<void> | undefined;
  private error: string | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly now: () => number;
  private readonly onFocus: (() => boolean | void) | undefined;
  private readonly focusTokenTtlMs: number;
  private readonly listenPort: number;
  private focusGrant: FocusGrant | undefined;
  private readonly connectorListeners = new Set<(result: DesktopConnectorResult) => void>();
  readonly store: DesktopAuthCallbackStore;
  private readonly connectors: DesktopConnectorCallbackStore;
  private connectorPage: DesktopConnectorStatus | undefined;

  constructor(options: DesktopAuthCallbackServerOptions = {}) {
    this.store = new DesktopAuthCallbackStore(options);
    this.connectors = new DesktopConnectorCallbackStore(options);
    this.now = options.now ?? Date.now;
    this.onFocus = options.onFocus;
    this.focusTokenTtlMs = options.focusTokenTtlMs ?? options.ttlMs ?? DEFAULT_FOCUS_TOKEN_TTL_MS;
    this.listenPort = options.listenPort ?? DEFAULT_CALLBACK_PORT;
    if (!Number.isFinite(this.focusTokenTtlMs) || this.focusTokenTtlMs <= 0) {
      throw new RangeError("auth focus token TTL must be positive");
    }
    if (!Number.isSafeInteger(this.listenPort) || this.listenPort < 1 || this.listenPort > 65_535) {
      throw new RangeError("auth callback port is invalid");
    }
  }

  start(): Promise<void> {
    if (this.startPromise) {
      return this.startPromise;
    }
    if (this.server?.listening) {
      return Promise.resolve();
    }
    this.startPromise = this.startListening().finally(() => {
      this.startPromise = undefined;
    });
    return this.startPromise;
  }

  private startListening(): Promise<void> {
    const server = createServer((request, response) => this.handleRequest(request.method, request.url, response));
    this.server = server;
    return new Promise<void>((resolve, reject) => {
      const onError = (cause: Error) => {
        server.removeListener("listening", onListening);
        this.server = undefined;
        this.error = cause.message;
        reject(cause);
      };
      const onListening = () => {
        server.removeListener("error", onError);
        this.error = null;
        resolve();
      };
      server.once("error", onError);
      server.once("listening", onListening);
      server.listen(this.listenPort, "127.0.0.1");
    });
  }

  async stop(): Promise<void> {
    const server = this.server;
    this.server = undefined;
    this.focusGrant = undefined;
    if (!server) {
      return;
    }
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }

  beginAuthorization(url: string): number {
    const authorizationId = this.store.beginAuthorization(url);
    this.issueFocusGrant();
    return authorizationId;
  }

  /** Registers the one-time state a connector sign-in must come back with, before the system browser opens. */
  beginConnection(state: string): void {
    this.connectors.begin(state);
    this.issueFocusGrant();
  }

  cancelConnection(state: string): void {
    this.connectors.cancel(state);
  }

  onConnectorResult(listener: (result: DesktopConnectorResult) => void): () => void {
    this.connectorListeners.add(listener);
    return () => this.connectorListeners.delete(listener);
  }

  cancelAuthorization(authorizationId: number): boolean {
    if (!this.store.cancelAuthorization(authorizationId)) {
      return false;
    }
    this.focusGrant = undefined;
    return true;
  }

  getStatus(): DesktopAuthCallbackStatus {
    return {
      callbackUrl: DESKTOP_AUTH_CALLBACK_URL,
      listening: this.server?.listening === true,
      error: this.error,
    };
  }

  getPending(): PendingAuthCallback | null {
    return this.store.getPending();
  }

  complete(id: number): boolean {
    return this.store.complete(id);
  }

  onCallbackReady(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private handleRequest(method: string | undefined, rawUrl: string | undefined, response: ServerResponse): void {
    const requestUrl = new URL(rawUrl ?? "/", DESKTOP_AUTH_CALLBACK_URL);
    const route = requestUrl.origin + requestUrl.pathname;
    if (method !== "GET") {
      this.writeHtml(response, 405, renderAuthCallbackPage(405, "This sign-in link only accepts a browser GET request."));
      return;
    }
    if (route === DESKTOP_AUTH_FOCUS_URL) {
      this.handleFocusRequest(requestUrl, response);
      return;
    }
    if (route === DESKTOP_CONNECTOR_CALLBACK_URL) {
      this.handleConnectorRequest(requestUrl, response);
      return;
    }
    if (route === DESKTOP_CONNECTOR_DONE_URL) {
      this.handleConnectorDoneRequest(response);
      return;
    }
    if (route !== DESKTOP_AUTH_CALLBACK_URL) {
      this.writeHtml(response, 404, renderAuthCallbackPage(404, "This sign-in link is no longer available."));
      return;
    }

    try {
      this.store.acceptCallback(requestUrl.toString());
      try {
        this.onFocus?.();
      } catch {
        // Keep the callback available for the explicit Return to Ardor fallback.
      }
      this.writeHtml(
        response,
        200,
        renderAuthCallbackPage(200, "Sign-in is continuing in Ardor Desktop.", this.activeFocusToken()),
      );
      for (const listener of this.listeners) listener();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "auth callback rejected";
      this.writeHtml(response, 400, renderAuthCallbackPage(400, message));
    }
  }

  private handleConnectorRequest(requestUrl: URL, response: ServerResponse): void {
    let result: DesktopConnectorResult;
    try {
      result = this.connectors.accept(requestUrl.toString());
    } catch {
      this.writeHtml(response, 400, renderAuthCallbackPage(400, "This connection link is no longer available."));
      return;
    }
    try {
      this.onFocus?.();
    } catch {
      // Keep going: the page below offers the explicit Return to Ardor fallback.
    }
    this.connectorPage = result.status;
    response
      .writeHead(303, { location: new URL(DESKTOP_CONNECTOR_DONE_URL).pathname, "cache-control": "no-store", "referrer-policy": "no-referrer" })
      .end();
    for (const listener of this.connectorListeners) listener(result);
  }

  /** NOTE: Shown once, right after the return it belongs to; the status alone carries nothing secret. */
  private handleConnectorDoneRequest(response: ServerResponse): void {
    const status = this.connectorPage;
    this.connectorPage = undefined;
    if (!status) {
      this.writeHtml(response, 404, renderAuthCallbackPage(404, "This connection link is no longer available."));
      return;
    }
    this.writeHtml(response, 200, renderConnectorCallbackPage(status, this.activeFocusToken()));
  }

  private handleFocusRequest(requestUrl: URL, response: ServerResponse): void {
    const tokens = requestUrl.searchParams.getAll("token");
    const token = tokens.length === 1 ? tokens[0] : undefined;
    const grant = this.focusGrant;
    if (!token || !grant || grant.expiresAt <= this.now() || token !== grant.token) {
      this.writeHtml(response, 404, renderAuthCallbackPage(404, "This sign-in handoff is no longer available."));
      return;
    }

    this.focusGrant = undefined;
    try {
      const focused = this.onFocus?.();
      if (focused === false) {
        throw new Error("desktop window is unavailable");
      }
      this.writeHtml(response, 200, renderAuthFocusPage(), {
        "content-security-policy":
          `default-src 'none'; base-uri 'none'; frame-ancestors 'none'; style-src 'unsafe-inline'; script-src '${FOCUS_SCRIPT_HASH}'`,
      });
    } catch {
      this.writeHtml(
        response,
        500,
        renderAuthCallbackPage(500, "Ardor is open, but its window could not be focused. Select Ardor from the taskbar to continue."),
      );
    }
  }

  private issueFocusGrant(): void {
    this.focusGrant = {
      token: randomUUID(),
      expiresAt: this.now() + this.focusTokenTtlMs,
    };
  }

  private activeFocusToken(): string | undefined {
    if (!this.focusGrant) {
      return undefined;
    }
    if (this.focusGrant.expiresAt <= this.now()) {
      this.focusGrant = undefined;
      return undefined;
    }
    return this.focusGrant.token;
  }

  private writeHtml(
    response: ServerResponse,
    status: number,
    body: string,
    extraHeaders: Record<string, string> = {},
  ): void {
    response
      .writeHead(status, {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store, max-age=0",
        pragma: "no-cache",
        "referrer-policy": "no-referrer",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "content-security-policy":
          "default-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'none'",
        ...extraHeaders,
      })
      .end(body);
  }
}
