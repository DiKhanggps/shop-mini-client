import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useSearchParams } from "react-router";
import { useCart } from "../hooks/useCart";
import LiveSearch from "./LiveSearch";
import "../styles/seasonal-christmas.css";

import type { CategoryState } from "../services/categoryService";

export default function Header({ catalog, onOpenCart, cartOpen }: { catalog: CategoryState; onOpenCart: () => void; cartOpen: boolean }) {
  const { count } = useCart();
  const [params] = useSearchParams();
  const { key } = useLocation();
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    // Hysteresis prevents repeated expand/shrink near the scroll threshold.
    const update = () => {
      // Freeze the current header height while the search has keyboard focus.
      // Changing the sticky header's height during editing can shift the page.
      if (document.activeElement?.closest(".live-search")) return;
      setCompact(previous => previous ? window.scrollY > 80 : window.scrollY > 160);
    };
    const onFocusOut = (event: FocusEvent) => {
      if (event.target instanceof Element && event.target.closest(".live-search")) {
        // Wait for focus to settle, including focus moving within the search.
        queueMicrotask(update);
      }
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    document.addEventListener("focusout", onFocusOut);
    return () => {
      window.removeEventListener("scroll", update);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);
  return <>
    <div className="announcement announcement--christmas">
      <div className="announcement-inner">
        <span className="season-tagline">Đồ dùng tốt. Cuộc sống dễ chịu.</span>
        <Link className="season-announcement-link" to="/?tag=christmas#catalog">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 2l6 8h-3l5 7H4l5-7H6l6-8Zm0 15v5"/></svg>
          Bộ sưu tập Giáng sinh <span aria-hidden="true">→</span>
        </Link>
        <Link to="/about">Về TheMuziHouse</Link>
      </div>
    </div>
    <header className={`header${compact ? " header--compact" : ""}`}>
      <div className="header-inner">
        <Link to="/" className="logo" aria-label="TheMuziHouse — Trang chủ"><span>TheMuziHouse<small>ĐỒ TỐT CHO CUỘC SỐNG</small></span></Link>
        <nav className="retail-nav" aria-label="Điều hướng chính">
          <Link to="/#featured">Sản phẩm</Link>
          {catalog.loading && <span role="status">Đang tải danh mục…</span>}
          {catalog.error && <span role="status" title={catalog.error}>Danh mục chưa tải được</span>}
          {catalog.categories.map(category => <NavLink key={category.id} to={`/category/${encodeURIComponent(category.name)}`}>{category.name}</NavLink>)}
        </nav>
        <LiveSearch key={key} initialQuery={params.get("q") || ""} />
        <button type="button" onMouseDown={event => event.preventDefault()} onClick={event => { event.currentTarget.focus({ preventScroll: true }); onOpenCart(); }} aria-haspopup="dialog" aria-expanded={cartOpen} className="cart-btn" aria-label={`Giỏ hàng, ${count} sản phẩm`}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg><span className="cart-badge">{count}</span></button>
      </div>
    </header>
  </>;
}
