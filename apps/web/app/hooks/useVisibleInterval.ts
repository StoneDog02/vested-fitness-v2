import { useEffect, useRef } from "react";

/**
 * Runs `callback` on an interval only while the tab is visible.
 * Hidden tabs do not call the server. Returning to the tab runs it immediately.
 */
export function useVisibleInterval(callback: () => void, intervalMs: number) {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    const tick = () => {
      if (document.visibilityState !== "visible") return;
      callbackRef.current();
    };

    const start = () => {
      if (interval) return;
      tick();
      interval = setInterval(tick, intervalMs);
    };

    const stop = () => {
      if (!interval) return;
      clearInterval(interval);
      interval = null;
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [intervalMs]);
}
