import { describe, expect, mock, test } from "bun:test";

import { createShellRendererRecovery, type ShellRendererRecoveryOptions } from "./shell-renderer-recovery";

function createHarness(overrides: Partial<ShellRendererRecoveryOptions> = {}) {
  let currentMs = 1_000;
  let quitting = false;
  const events: string[] = [];
  const recover = createShellRendererRecovery({
    hideNativePanes: mock(() => {
      events.push("hide");
    }),
    isQuitting: () => quitting,
    reloadShell: mock(() => {
      events.push("reload");
    }),
    now: () => currentMs,
    ...overrides,
  });
  return {
    advance: (ms: number) => {
      currentMs += ms;
    },
    events,
    quit: () => {
      quitting = true;
    },
    recover,
  };
}

describe("shell renderer recovery", () => {
  test("hides native panes before reloading a crashed shell", () => {
    const harness = createHarness();

    expect(harness.recover("crashed")).toBe("reloaded");
    expect(harness.events).toEqual(["hide", "reload"]);
  });

  test("ignores a clean exit and a renderer that ends during quit", () => {
    const harness = createHarness();

    expect(harness.recover("clean-exit")).toBe("ignored");
    harness.quit();
    expect(harness.recover("oom")).toBe("ignored");
    expect(harness.events).toEqual([]);
  });

  test("stops reloading after the crash-loop budget but keeps panes hidden", () => {
    const harness = createHarness();

    expect(harness.recover("crashed")).toBe("reloaded");
    harness.advance(1_000);
    expect(harness.recover("oom")).toBe("reloaded");
    harness.advance(1_000);
    expect(harness.recover("killed")).toBe("reloaded");
    harness.advance(1_000);
    expect(harness.recover("crashed")).toBe("reload-limit-reached");
    expect(harness.events).toEqual(["hide", "reload", "hide", "reload", "hide", "reload", "hide"]);

    harness.advance(60_000);
    expect(harness.recover("killed")).toBe("reloaded");
  });
});
