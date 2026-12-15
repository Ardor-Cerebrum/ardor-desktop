import { appendFileSync } from "node:fs";
import type { WebContents } from "electron";

const SAMPLE_INTERVAL_MS = 60_000;

// NOTE(ARD-4059): The shell renderer ran out of V8 heap after hours of use. Log heap size and exit reason until the leak is fixed, then remove.
export function logShellRendererHealth(contents: Pick<WebContents, "executeJavaScript" | "on">, logPath: string): void {
  const write = (record: object) => {
    try {
      appendFileSync(logPath, `${JSON.stringify({ at: new Date(), ...record })}\n`, { mode: 0o600 });
    } catch (cause) {
      console.warn("Shell renderer health log failed", cause);
    }
  };
  const timer = setInterval(() => {
    contents.executeJavaScript("performance.memory.usedJSHeapSize").then(
      (usedBytes: unknown) => write({ jsHeapUsedBytes: Number(usedBytes) }),
      () => undefined,
    );
  }, SAMPLE_INTERVAL_MS);
  contents.on("render-process-gone", (_event, { reason, exitCode }) => write({ reason, exitCode }));
  contents.on("destroyed", () => clearInterval(timer));
}
