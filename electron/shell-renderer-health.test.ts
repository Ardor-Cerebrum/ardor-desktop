import { afterEach, describe, expect, mock, test } from "bun:test";
import { mkdtemp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
  createRotatingLineLog,
  monitorShellRendererHealth,
  parseJsHeapSample,
  SHELL_RENDERER_HEALTH_LOG_VERSION,
  SHELL_RENDERER_JS_HEAP_PROBE,
  type ShellRendererHealthTarget,
} from "./shell-renderer-health";

type GoneListener = Parameters<ShellRendererHealthTarget["on"]>[1];

function createTarget(overrides: Partial<ShellRendererHealthTarget> = {}) {
  const listeners = new Set<GoneListener>();
  const target: ShellRendererHealthTarget = {
    isDestroyed: () => false,
    getOSProcessId: () => 4242,
    executeJavaScript: mock(async () => ({ used: 1_000, total: 2_000, limit: 4_000 })),
    on: (_event, listener) => listeners.add(listener),
    off: (_event, listener) => listeners.delete(listener),
    ...overrides,
  };
  return { target, listeners, emitGone: (reason: string, exitCode: number) => listeners.forEach((l) => l({}, { reason, exitCode })) };
}

const NOW = new Date("2026-12-07T18:29:50.000Z");
const tick = (ms: number) => new Promise((resolveTick) => setTimeout(resolveTick, ms));

function collect() {
  const lines: Record<string, unknown>[] = [];
  return { lines, appendRecord: async (line: string) => void lines.push(JSON.parse(line)) };
}

describe("monitorShellRendererHealth", () => {
  test("samples the shell's process memory and JS heap on each interval", async () => {
    const { target } = createTarget();
    const { lines, appendRecord } = collect();
    const stop = monitorShellRendererHealth({
      target,
      appendRecord,
      getProcessMetrics: () => [
        { pid: 1, memory: { workingSetSize: 1, peakWorkingSetSize: 1 } },
        { pid: 4242, memory: { workingSetSize: 300_000, peakWorkingSetSize: 350_000 } },
      ],
      now: () => NOW,
      intervalMs: 5,
    });
    await tick(30);
    stop();

    expect(target.executeJavaScript).toHaveBeenCalledWith(SHELL_RENDERER_JS_HEAP_PROBE);
    expect(lines[0]).toEqual({
      v: SHELL_RENDERER_HEALTH_LOG_VERSION,
      at: NOW.toISOString(),
      kind: "sample",
      pid: 4242,
      workingSetKiB: 300_000,
      peakWorkingSetKiB: 350_000,
      jsHeapUsedBytes: 1_000,
      jsHeapTotalBytes: 2_000,
      jsHeapLimitBytes: 4_000,
    });
  });

  test("records why the shell renderer went away", async () => {
    const { target, emitGone, listeners } = createTarget();
    const { lines, appendRecord } = collect();
    const stop = monitorShellRendererHealth({ target, appendRecord, getProcessMetrics: () => [], now: () => NOW, intervalMs: 5 });
    await tick(12);
    emitGone("oom", 133);
    await tick(0);
    stop();

    expect(lines.at(-1)).toEqual({
      v: 1,
      at: NOW.toISOString(),
      kind: "gone",
      reason: "oom",
      exitCode: 133,
      lastSample: {
        pid: 4242,
        workingSetKiB: null,
        peakWorkingSetKiB: null,
        jsHeapUsedBytes: 1_000,
        jsHeapTotalBytes: 2_000,
        jsHeapLimitBytes: 4_000,
      },
    });
    expect(listeners.size).toBe(0);
  });

  test("keeps at most one heap probe outstanding while the renderer is unresponsive", async () => {
    const executeJavaScript = mock(() => new Promise<unknown>(() => undefined));
    const { target } = createTarget({ executeJavaScript });
    const { lines, appendRecord } = collect();
    const stop = monitorShellRendererHealth({
      target,
      appendRecord,
      getProcessMetrics: () => [],
      now: () => NOW,
      intervalMs: 5,
      probeTimeoutMs: 8,
    });
    await tick(60);
    stop();

    expect(executeJavaScript).toHaveBeenCalledTimes(1);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every((line) => line.jsHeapUsedBytes === null)).toBe(true);
  });

  test("skips samples when the shell has no live renderer process", async () => {
    const { target } = createTarget({ getOSProcessId: () => 0 });
    const { lines, appendRecord } = collect();
    const stop = monitorShellRendererHealth({ target, appendRecord, getProcessMetrics: () => [], now: () => NOW, intervalMs: 5 });
    await tick(20);
    stop();

    expect(lines).toEqual([]);
    expect(target.executeJavaScript).not.toHaveBeenCalled();
  });
});

describe("parseJsHeapSample", () => {
  test("accepts non-negative integer byte counts only", () => {
    expect(parseJsHeapSample({ used: 1, total: 2, limit: 3 })).toEqual({
      jsHeapUsedBytes: 1,
      jsHeapTotalBytes: 2,
      jsHeapLimitBytes: 3,
    });
    expect(parseJsHeapSample(null)).toBeNull();
    expect(parseJsHeapSample("1")).toBeNull();
    expect(parseJsHeapSample({ used: -1, total: 2, limit: 3 })).toBeNull();
    expect(parseJsHeapSample({ used: 1.5, total: 2, limit: 3 })).toBeNull();
    expect(parseJsHeapSample({ used: 1, total: "2", limit: 3 })).toBeNull();
  });
});

describe("createRotatingLineLog", () => {
  let directory: string | undefined;
  afterEach(async () => {
    if (directory) await rm(directory, { recursive: true, force: true });
  });

  test("appends lines with owner-only permissions and rotates past the size cap", async () => {
    directory = await mkdtemp(join(tmpdir(), "shell-health-"));
    const filePath = join(directory, "logs", "health.jsonl");
    const append = createRotatingLineLog(filePath, 20);

    await append("0123456789\n");
    await append("abcdefghij\n");

    expect(await readFile(`${filePath}.1`, "utf8")).toBe("0123456789\n");
    expect(await readFile(filePath, "utf8")).toBe("abcdefghij\n");
    if (process.platform !== "win32") {
      expect((await stat(filePath)).mode & 0o777).toBe(0o600);
    }
  });

  test("swallows write failures so diagnostics never break the app", async () => {
    directory = await mkdtemp(join(tmpdir(), "shell-health-"));
    const blocker = join(directory, "blocker");
    await writeFile(blocker, "");
    const warn = mock(() => undefined);
    const originalWarn = console.warn;
    console.warn = warn;
    try {
      const append = createRotatingLineLog(join(blocker, "health.jsonl"));
      await append("x\n");
      await append("y\n");
    } finally {
      console.warn = originalWarn;
    }
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
