import { useEffect, useId, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

function AccountIcon() {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 21v-2.5a7.5 7.5 0 0 1 15 0V21"/></svg>;
}

export default function AccountMenu() {
  const { user, loading, logout } = useAuth();
  const { pathname, search, hash } = useLocation();
  const from = /^\/(login|register)\/?$/i.test(pathname) ? "/" : pathname + search + hash;
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`tmh-account${user ? " tmh-account--signed" : ""}`} ref={root}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      {loading ? <span className="tmh-account-loading" role="status" aria-label="Đang kiểm tra tài khoản"><AccountIcon /></span> : !user ? (
        <div className="tmh-account-guest">
          <Link className="tmh-account-login" to="/login" state={{ from }}><AccountIcon />Đăng nhập</Link>
          <Link className="tmh-account-register" to="/register" state={{ from }}>Đăng ký</Link>
        </div>
      ) : null}
      {!loading && <>
        <button ref={trigger} type="button" className="tmh-account-trigger" aria-label={user ? `Tài khoản của ${user.fullName}` : "Tài khoản: đăng nhập hoặc đăng ký"}
          aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(value => !value)}>
          <AccountIcon />
          <span className="tmh-account-trigger-label">Tài khoản</span>
          <svg className="tmh-account-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5"/></svg>
        </button>
        <div className="tmh-account-panel" id={panelId} hidden={!open}>
          {user ? <>
            <div className="tmh-account-profile">
              <span className="tmh-account-eyebrow">TÀI KHOẢN</span>
              <strong>{user.fullName}</strong>
              <span>{user.role === "admin" ? "Quản trị viên" : "Khách hàng"}</span>
            </div>
            <Link className="tmh-account-item" to="/account" onClick={() => setOpen(false)}>Thông tin tài khoản <span aria-hidden="true">→</span></Link>
            <Link className="tmh-account-item" to="/account/orders" onClick={() => setOpen(false)}>Đơn hàng của tôi <span aria-hidden="true">→</span></Link>
            <Link className="tmh-account-item" to="/account/security" onClick={() => setOpen(false)}>Đổi mật khẩu <span aria-hidden="true">→</span></Link>
            {user.role === "admin" && <>
              <Link className="tmh-account-item" to="/admin/products" onClick={() => setOpen(false)}>Quản trị sản phẩm <span aria-hidden="true">→</span></Link>
              <Link className="tmh-account-item" to="/admin/orders" onClick={() => setOpen(false)}>Quản trị đơn hàng <span aria-hidden="true">→</span></Link>
            </>}
            <button className="tmh-account-item tmh-account-logout" type="button" onClick={() => { setOpen(false); logout(); }}>Đăng xuất <span aria-hidden="true">↗</span></button>
          </> : <>
            <div className="tmh-account-profile"><span className="tmh-account-eyebrow">THEMUZIHOUSE</span><strong>Chào mừng bạn</strong></div>
            <Link className="tmh-account-item" to="/login" state={{ from }} onClick={() => setOpen(false)}>Đăng nhập <span aria-hidden="true">→</span></Link>
            <Link className="tmh-account-item" to="/register" state={{ from }} onClick={() => setOpen(false)}>Đăng ký <span aria-hidden="true">→</span></Link>
          </>}
        </div>
      </>}
    </div>
  );
}
