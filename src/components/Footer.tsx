import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router";

import type { CategoryState } from "../services/categoryService";
const mobileQuery = "(max-width: 760px)";

function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getMobileSnapshot() {
  return window.matchMedia(mobileQuery).matches;
}

function getServerSnapshot() {
  return false;
}

function FooterGroup({ title, mobile, children }: { title: string; mobile: boolean; children: ReactNode }) {
  return (
    <nav className="footer-group" aria-label={title}>
      {mobile ? (
        <details className="footer-accordion">
          <summary>{title}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg></summary>
          <ul className="footer-links">{children}</ul>
        </details>
      ) : (
        <><h3>{title}</h3><ul className="footer-links">{children}</ul></>
      )}
    </nav>
  );
}

export default function Footer({ catalog }: { catalog: CategoryState }) {
  const mobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getServerSnapshot);

  function backToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.querySelector<HTMLElement>(".header .logo")?.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" className="footer-logo" aria-label="TheMuziHouse — Trang chủ">
            TheMuziHouse<small>ĐỒ TỐT CHO CUỘC SỐNG</small>
          </Link>
          <p>Ít hơn, nhưng tốt hơn.<br />Cùng bạn vun vén một cuộc sống giản đơn.</p>
          <a className="footer-contact-icon" href="mailto:hotro@themuzihouse.vn" aria-label="Gửi email cho TheMuziHouse">
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>
          </a>
        </div>
        <FooterGroup title="Danh mục sản phẩm" mobile={mobile}>
          {catalog.loading && <li role="status">Đang tải danh mục…</li>}
          {catalog.error && <li role="status">Không tải được danh mục.</li>}
          {!catalog.loading && !catalog.error && catalog.categories.length === 0 && <li>Chưa có danh mục.</li>}
          {catalog.categories.map(category => <li key={category.id}><Link to={`/category/${encodeURIComponent(category.name)}`}>{category.name}</Link></li>)}
        </FooterGroup>
        <FooterGroup title="Mua sắm" mobile={mobile}>
          <li><Link to="/#featured">Tất cả sản phẩm</Link></li>
          <li><Link to="/cart">Giỏ hàng của bạn</Link></li>
        </FooterGroup>
        <FooterGroup title="Về TheMuziHouse" mobile={mobile}>
          <li><Link to="/about">Câu chuyện thương hiệu</Link></li>
          <li><a href="mailto:hotro@themuzihouse.vn">hotro@themuzihouse.vn</a></li>
        </FooterGroup>
      </div>
      <div className="footer-bottom-wrap">
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} TheMuziHouse</span>
          <span className="footer-tagline">Chọn giản đơn. Sống trọn vẹn.</span>
          <button type="button" className="footer-back-top" onClick={backToTop}>
            Về đầu trang <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" /></svg>
          </button>
        </div>
      </div>
    </footer>
  );
}
