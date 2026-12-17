import { useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";
import type { CategoryState } from "../services/categoryService";

const mobileQuery = "(max-width: 760px)";
const email = "hotro@themuzihouse.vn";

function subscribeMobile(callback: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}
function getMobileSnapshot() { return window.matchMedia(mobileQuery).matches; }
function getServerSnapshot() { return false; }

function Arrow() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>;
}
function Mail() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>;
}
function FooterGroup({ title, mobile, children }: { title: string; mobile: boolean; children: ReactNode }) {
  return <nav className="footer-group" aria-label={title}>
    {mobile ? <details className="footer-accordion">
      <summary>{title}<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14M12 5v14" className="footer-plus"/><path d="M5 12h14" className="footer-minus"/></svg></summary>
      <ul className="footer-links">{children}</ul>
    </details> : <><h3>{title}</h3><ul className="footer-links">{children}</ul></>}
  </nav>;
}

export default function Footer({ catalog }: { catalog: CategoryState }) {
  const mobile = useSyncExternalStore(subscribeMobile, getMobileSnapshot, getServerSnapshot);
  const { user, loading } = useAuth();
  const { pathname, search, hash } = useLocation();
  const from = /^\/(login|register)\/?$/i.test(pathname) ? "/" : pathname + search + hash;

  return <footer className="site-footer tmh-footer-v4">
    <div className="footer-inner">
      <section className="footer-brand" aria-label="TheMuziHouse">
        <Link to="/" className="footer-logo" aria-label="TheMuziHouse — Trang chủ">
          TheMuziHouse<small>ĐỒ TỐT CHO CUỘC SỐNG</small>
        </Link>
        <p className="footer-brand-message">Ít hơn, nhưng tốt hơn.</p>
        <p className="footer-brand-copy">Cùng bạn vun vén một cuộc sống giản đơn.</p>
        <div className="footer-account-cta">
          {loading ? <span role="status" className="footer-account-status">Đang kiểm tra tài khoản…</span> : user ? <>
            <p className="footer-cta-heading">Không gian của bạn</p>
            <p className="footer-cta-copy">Xem lại những món đồ đã chọn và theo dõi đơn hàng.</p>
            <Link className="footer-primary" to="/my-orders">Đơn hàng của tôi <Arrow /></Link>
          </> : <>
            <p className="footer-cta-heading">Cùng TheMuziHouse</p>
            <p className="footer-cta-copy">Tạo tài khoản để mua sắm và theo dõi đơn hàng dễ dàng hơn.</p>
            <Link className="footer-primary" to="/register" state={{ from }}>Tạo tài khoản <Arrow /></Link>
            <Link className="footer-signin" to="/login" state={{ from }}>Đã có tài khoản? Đăng nhập</Link>
          </>}
        </div>
      </section>
      <FooterGroup title="Danh mục sản phẩm" mobile={mobile}>
        {catalog.loading && <li role="status">Đang tải danh mục…</li>}
        {catalog.error && <li><span role="status">Không tải được danh mục.</span><button type="button" className="footer-retry" onClick={catalog.retry}>Thử lại</button></li>}
        {!catalog.loading && !catalog.error && catalog.categories.length === 0 && <li>Chưa có danh mục.</li>}
        {catalog.categories.map(category => <li key={category.id}><Link to={`/category/${encodeURIComponent(category.name)}`}>{category.name}</Link></li>)}
      </FooterGroup>
      <FooterGroup title="Mua sắm" mobile={mobile}>
        <li><Link to="/#featured">Tất cả sản phẩm</Link></li>
        <li><Link to="/?tag=christmas#catalog">Bộ sưu tập Giáng sinh</Link></li>
        <li><Link to="/cart">Giỏ hàng của bạn</Link></li>
        <li><Link to="/checkout">Thanh toán</Link></li>
      </FooterGroup>
      <FooterGroup title="Tài khoản" mobile={mobile}>
        <li><Link to="/my-orders">Đơn hàng của tôi</Link></li>
        <li><Link to="/change-password">Đổi mật khẩu</Link></li>
        {!loading && user && <li><Link to="/login" state={{ from }}>Thông tin tài khoản</Link></li>}
        {!loading && !user && <><li><Link to="/login" state={{ from }}>Đăng nhập</Link></li><li><Link to="/register" state={{ from }}>Đăng ký</Link></li></>}
      </FooterGroup>
      <FooterGroup title="Về TheMuziHouse" mobile={mobile}>
        <li><Link to="/about">Câu chuyện thương hiệu</Link></li>
        <li><a href={`mailto:${email}`}>Liên hệ hỗ trợ</a></li>
        <li><a className="footer-email" href={`mailto:${email}`}>{email}</a></li>
      </FooterGroup>
    </div>
    <div className="footer-bottom-wrap">
      <div className="footer-service-row">
        <a className="footer-support" href={`mailto:${email}`}><Mail /><span>Hỗ trợ khách hàng qua email</span><Arrow /></a>
        <div className="footer-payment"><svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg><span>Thanh toán khi nhận hàng <strong>(COD)</strong></span></div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} TheMuziHouse</span>
        <span className="footer-tagline">Chọn giản đơn. Sống trọn vẹn.</span>
        <span className="footer-locale">Việt Nam · Tiếng Việt</span>
      </div>
    </div>
  </footer>;
}
