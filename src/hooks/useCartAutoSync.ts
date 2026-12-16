import { useEffect, useRef } from "react";

/** Refresh only while the cart surface is open; never poll or change scroll. */
export function useCartAutoSync(enabled: boolean, busy: boolean, refresh: () => Promise<boolean>) {
  const requested = useRef(true);
  const lastEvent = useRef(0);

  useEffect(() => {
    if (!enabled) { requested.current = true; return; }
    if (!busy && requested.current) {
      requested.current = false;
      void refresh();
    }
    const onReturn = () => {
      if (document.visibilityState !== "visible") return;
      // Focus and visibilitychange often fire together.
      const now = Date.now();
      if (now - lastEvent.current < 1000) return;
      lastEvent.current = now;
      if (busy) { requested.current = true; return; }
      requested.current = false;
      void refresh();
    };
    const onOnline = () => {
      if (document.visibilityState !== "visible") return;
      if (busy) { requested.current = true; return; }
      requested.current = false;
      void refresh();
    };
    window.addEventListener("focus", onReturn);
    window.addEventListener("online", onOnline);
    document.addEventListener("visibilitychange", onReturn);
    return () => {
      window.removeEventListener("focus", onReturn);
      window.removeEventListener("online", onOnline);
      document.removeEventListener("visibilitychange", onReturn);
    };
  }, [enabled, busy, refresh]);
}
