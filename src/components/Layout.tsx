import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router";
import Header from "./Header";
import CartDrawer from "./CartDrawer";
import Footer from "./Footer";
import BackToTop from "./BackToTop";
import { useCart } from "../hooks/useCart";
import { getCategories } from "../services/categoryService";
import type { CategoryState } from "../services/categoryService";
import { StatePanel } from "./SystemState";
import "../styles/system-state.css";

export default function Layout() {
  const { toastMessage, toastKind, clearToast } = useCart();
  const { key, hash, pathname, state } = useLocation();
  const previousPath = useRef<string | null>(null);
  const [catalogData, setCatalog] = useState<Omit<CategoryState, "retry">>({ categories: [], loading: true, error: "" });
  const [attempt, setAttempt] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);
  const retry = useCallback(() => {
    setCatalog({ categories: [], loading: true, error: "" });
    setAttempt(value => value + 1);
  }, []);
  const catalog: CategoryState = { ...catalogData, retry };

  // Load once per layout mount; Header, Footer and pages share the same data.
  useEffect(() => {
    const controller = new AbortController();
    getCategories(controller.signal)
      .then(categories => {
        if (!controller.signal.aborted) setCatalog({ categories, loading: false, error: "" });
      })
      .catch(error => {
        if (!controller.signal.aborted) setCatalog({ categories: [], loading: false, error: error instanceof Error ? error.message : "Không tải được danh mục." });
      });
    return () => controller.abort();
  }, [attempt]);

  useLayoutEffect(() => {
    closeDrawer();
    const samePath = previousPath.current === pathname;
    previousPath.current = pathname;
    if (!hash && samePath && state?.preserveCatalogScroll === true) return;
    if (!hash) {
      // A new page opens at the top before the browser paints it.
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      return;
    }

    let id = hash.slice(1);
    try {
      id = decodeURIComponent(id);
    } catch {
      // A malformed fragment can still be used as a literal ID.
    }

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ block: "start", behavior: "instant" });
      return true;
    };

    if (scrollToTarget()) return;

    // HomePage loads products asynchronously. Wait for the anchor rather
    // than jumping to the banner or losing the requested scroll position.
    const main = document.getElementById("main-content");
    if (!main) return;
    const observer = new MutationObserver(() => {
      if (scrollToTarget()) observer.disconnect();
    });
    observer.observe(main, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [key, hash, pathname, state, closeDrawer]);

  return (
    <>
      <a className="skip-link" href="#main-content">Chuyển đến nội dung</a>
      <Header catalog={catalog} onOpenCart={openDrawer} cartOpen={drawerOpen} />
      <main id="main-content">
        {catalog.error && pathname !== "/" && !pathname.startsWith("/category/") && <div className="container"><StatePanel kind="error" title="Không tải được danh mục" message={catalog.error} onRetry={retry}/></div>}
        <Outlet context={catalog} />
      </main>
      <Footer catalog={catalog} />
      <BackToTop blocked={drawerOpen || Boolean(toastMessage)} />

      {drawerOpen && <CartDrawer onClose={closeDrawer} />}

      {!drawerOpen && toastMessage && (
        <div className={`toast-notification system-toast system-toast--${toastKind}`} role={toastKind === "warning" ? "alert" : "status"}>
          <span className="toast-icon" aria-hidden="true">
            {toastKind === "success" ? "✓" : "!"}
          </span>
          <span className="toast-text">{toastMessage}</span>
          {toastKind === "success" && pathname !== "/cart" && <button
            type="button"
            className="toast-action cart-drawer-toast-action"
            onClick={() => { clearToast(); openDrawer(); }}
          >
            Xem giỏ
          </button>}
          <button
            type="button"
            className="toast-close"
            onClick={clearToast}
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}
