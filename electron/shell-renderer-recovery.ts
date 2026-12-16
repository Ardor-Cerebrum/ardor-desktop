const SHELL_RENDERER_RELOAD_LIMIT = 3;
const SHELL_RENDERER_RELOAD_WINDOW_MS = 60_000;

export type ShellRendererRecoveryAction = "reloaded" | "ignored" | "reload-limit-reached";

export interface ShellRendererRecoveryOptions {
  // NOTE(ARD-4058): Native pane views sit above the shell, so a dead shell must not leave them on screen.
  hideNativePanes(): void;
  isQuitting(): boolean;
  reloadShell(): void;
  now?: () => number;
}

export function createShellRendererRecovery(
  options: ShellRendererRecoveryOptions,
): (reason: string) => ShellRendererRecoveryAction {
  const now = options.now ?? Date.now;
  let windowStartMs = Number.NEGATIVE_INFINITY;
  let reloadsInWindow = 0;

  return (reason) => {
    if (reason === "clean-exit" || options.isQuitting()) {
      return "ignored";
    }
    options.hideNativePanes();
    const currentMs = now();
    if (currentMs - windowStartMs >= SHELL_RENDERER_RELOAD_WINDOW_MS) {
      windowStartMs = currentMs;
      reloadsInWindow = 0;
    }
    if (reloadsInWindow >= SHELL_RENDERER_RELOAD_LIMIT) {
      return "reload-limit-reached";
    }
    reloadsInWindow += 1;
    options.reloadShell();
    return "reloaded";
  };
}
