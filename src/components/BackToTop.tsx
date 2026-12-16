import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import "../styles/back-to-top.css";

const SHOW_AFTER = 500;

export default function BackToTop({ blocked = false }: { blocked?: boolean }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > SHOW_AFTER);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  const enabled = visible && !blocked;

  function goToTop(event: MouseEvent<HTMLButtonElement>) {
    // Preserve logical keyboard navigation without triggering a separate scroll.
    if (event.detail === 0) {
      document.querySelector<HTMLElement>(".header .logo")?.focus({ preventScroll: true });
    }
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <button
      type="button"
      className={`back-to-top${enabled ? " is-visible" : ""}`}
      aria-label="Về đầu trang"
      title="Về đầu trang"
      aria-hidden={!enabled}
      disabled={!enabled}
      tabIndex={enabled ? 0 : -1}
      onClick={goToTop}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
