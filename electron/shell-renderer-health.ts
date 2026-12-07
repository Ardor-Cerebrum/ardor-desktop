import { appendFile, chmod, mkdir, rename, stat } from "node:fs/promises";
import { dirname } from "node:path";

// NOTE(ARD-4059): the shell renderer died with a V8 heap OOM after hours of use and left no trace. This local,
// size-bounded JSONL log keeps numeric memory samples only (no URLs, titles or page data) so the next occurrence
// shows which heap grew and how fast. Remove once the growth source is found and fixed.
export const SHELL_RENDERER_HEALTH_LOG_VERSION = 1;
export const SHELL_RENDERER_HEALTH_LOG_FILE_NAME = "shell-renderer-health.jsonl";
const LOG_MAX_BYTES = 1024 * 1024;
const SAMPLE_INTERVAL_MS = 60_000;
const JS_HEAP_PROBE_TIMEOUT_MS = 10_000;

// NOTE(ARD-4059): Chromium's non-standard performance.memory is quantized, which is precise enough for GB-scale trends
// without enabling precise memory info for every web page.
export const SHELL_RENDERER_JS_HEAP_PROBE =
  "(() => { const m = globalThis.performance && performance.memory; return m ? { used: m.usedJSHeapSize, total: m.totalJSHeapSize, limit: m.jsHeapSizeLimit } : null; })()";

type GoneListener = (event: unknown, details: { reason: string; exitCode: number }) => void;

export interface ShellRendererHealthTarget {
  isDestroyed(): boolean;
  getOSProcessId(): number;
  executeJavaScript(code: string): Promise<unknown>;
  on(event: "render-process-gone", listener: GoneListener): unknown;
  off(event: "render-process-gone", listener: GoneListener): unknown;
}

interface ProcessMemoryMetric {
  pid: number;
  memory: { workingSetSize: number; peakWorkingSetSize: number };
}

interface ShellRendererHealthOptions {
  target: ShellRendererHealthTarget;
  getProcessMetrics(): readonly ProcessMemoryMetric[];
  appendRecord(line: string): Promise<void>;
  now(): Date;
  intervalMs?: number;
  probeTimeoutMs?: number;
}

interface JsHeapSample {
  jsHeapUsedBytes: number;
  jsHeapTotalBytes: number;
  jsHeapLimitBytes: number;
}

const EMPTY_JS_HEAP_SAMPLE = { jsHeapUsedBytes: null, jsHeapTotalBytes: null, jsHeapLimitBytes: null };

export function monitorShellRendererHealth(options: ShellRendererHealthOptions): () => void {
  const { target } = options;
  const probeTimeoutMs = options.probeTimeoutMs ?? JS_HEAP_PROBE_TIMEOUT_MS;
  let probeInFlight = false;
  let stopped = false;
  let lastSample: Record<string, unknown> | undefined;

  const write = (record: Record<string, unknown>) =>
    options.appendRecord(`${JSON.stringify({ v: SHELL_RENDERER_HEALTH_LOG_VERSION, at: options.now().toISOString(), ...record })}\n`);

  const sample = async () => {
    if (stopped || target.isDestroyed()) return;
    const pid = target.getOSProcessId();
    if (pid <= 0) return;
    const memory = options.getProcessMetrics().find((metric) => metric.pid === pid)?.memory;
    const heap = await probeJsHeap();
    if (stopped) return;
    lastSample = {
      pid,
      workingSetKiB: memory?.workingSetSize ?? null,
      peakWorkingSetKiB: memory?.peakWorkingSetSize ?? null,
      ...(heap ?? EMPTY_JS_HEAP_SAMPLE),
    };
    await write({ kind: "sample", ...lastSample });
  };

  // NOTE(ARD-4059): a hung renderer never settles executeJavaScript, so at most one probe is outstanding at a time.
  const probeJsHeap = async (): Promise<JsHeapSample | null> => {
    if (probeInFlight) return null;
    probeInFlight = true;
    const probe = target.executeJavaScript(SHELL_RENDERER_JS_HEAP_PROBE).finally(() => {
      probeInFlight = false;
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<null>((resolveTimeout) => {
      timer = setTimeout(() => resolveTimeout(null), probeTimeoutMs);
    });
    try {
      return parseJsHeapSample(await Promise.race([probe, timeout]));
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  const onGone: GoneListener = (_event, details) => {
    void write({ kind: "gone", reason: String(details.reason).slice(0, 64), exitCode: details.exitCode, lastSample: lastSample ?? null });
  };

  target.on("render-process-gone", onGone);
  const interval = setInterval(() => void sample(), options.intervalMs ?? SAMPLE_INTERVAL_MS);
  interval.unref?.();
  return () => {
    stopped = true;
    clearInterval(interval);
    target.off("render-process-gone", onGone);
  };
}

export function parseJsHeapSample(value: unknown): JsHeapSample | null {
  if (typeof value !== "object" || value === null) return null;
  const { used, total, limit } = value as Record<string, unknown>;
  if (!(isByteCount(used) && isByteCount(total) && isByteCount(limit))) return null;
  return { jsHeapUsedBytes: used, jsHeapTotalBytes: total, jsHeapLimitBytes: limit };
}

export function createRotatingLineLog(filePath: string, maxBytes = LOG_MAX_BYTES) {
  let queue = Promise.resolve();
  let warned = false;
  let sizeBytes: number | undefined;
  const appendLine = async (line: string) => {
    if (sizeBytes === undefined) {
      await mkdir(dirname(filePath), { recursive: true, mode: 0o700 });
      sizeBytes = await stat(filePath).then(
        (stats) => stats.size,
        () => 0,
      );
    }
    const lineBytes = Buffer.byteLength(line);
    if (sizeBytes > 0 && sizeBytes + lineBytes > maxBytes) {
      await rename(filePath, `${filePath}.1`);
      sizeBytes = 0;
    }
    await appendFile(filePath, line, { encoding: "utf8", mode: 0o600 });
    if (sizeBytes === 0) {
      // NOTE(ARD-4059): appendFile applies mode only on creation; enforce owner-only access like other persisted files.
      await chmod(filePath, 0o600);
    }
    sizeBytes += lineBytes;
  };
  return (line: string): Promise<void> => {
    queue = queue.then(() => appendLine(line)).catch((cause: unknown) => {
      sizeBytes = undefined;
      if (!warned) {
        warned = true;
        console.warn("Shell renderer health log could not be written", cause);
      }
    });
    return queue;
  };
}

function isByteCount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
