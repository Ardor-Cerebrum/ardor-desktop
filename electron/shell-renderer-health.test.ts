import { afterEach, beforeEach, expect, jest, test } from "bun:test";
import { EventEmitter } from "node:events";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { WebContents } from "electron";

import { logShellRendererHealth } from "./shell-renderer-health";

let directory: string;
let logPath: string;

beforeEach(() => {
  jest.useFakeTimers();
  directory = mkdtempSync(join(tmpdir(), "shell-health-"));
  logPath = join(directory, "health.jsonl");
});

afterEach(() => {
  jest.useRealTimers();
  rmSync(directory, { recursive: true, force: true });
});

function monitor() {
  const executeJavaScript = jest.fn(async () => 1_000);
  const contents = Object.assign(new EventEmitter(), { executeJavaScript });
  logShellRendererHealth(contents as unknown as WebContents, logPath);
  return contents;
}

test("logs the JS heap every minute and the exit reason until the shell is destroyed", async () => {
  const contents = monitor();
  jest.advanceTimersByTime(60_000);
  await Promise.resolve();
  contents.emit("render-process-gone", {}, { reason: "oom", exitCode: 5 });
  contents.emit("destroyed");
  jest.advanceTimersByTime(60_000);

  const records = readFileSync(logPath, "utf8").trim().split("\n").map((line) => JSON.parse(line));
  expect(records).toEqual([
    { at: expect.any(String), jsHeapUsedBytes: 1_000 },
    { at: expect.any(String), reason: "oom", exitCode: 5 },
  ]);
  expect(contents.executeJavaScript).toHaveBeenCalledTimes(1);
});

test("a failed write does not break the app", () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => undefined);
  logPath = join(directory, "missing", "health.jsonl");
  monitor().emit("render-process-gone", {}, { reason: "crashed", exitCode: 5 });

  expect(warn).toHaveBeenCalledTimes(1);
  warn.mockRestore();
});
