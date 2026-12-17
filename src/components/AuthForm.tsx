import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import "../styles/auth-page.css";

// Only accept an internal destination. Never redirect to a URL supplied by a third party.
function returnPath(state: unknown): string {
  if (typeof state !== "object" || state === null || !("from" in state)) return "/account";
  const from = state.from;
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//") || /[\\\x00-\x1f\x7f]/.test(from)) return "/account";
  try {
    const url = new URL(from, window.location.origin);
    if (url.origin !== window.location.origin || /^\/(login|register)\/?$/i.test(url.pathname)) return "/account";
    return url.pathname + url.search + url.hash;
  } catch { return "/account"; }
}

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const { user, loading, sessionExpired, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = returnPath(location.state);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [visible, setVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const busy = loading || submitting;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || loading) return;
    setError("");
    if (isRegister) {
      if (fullName.trim().length < 2) { setError("Họ tên tối thiểu 2 ký tự."); return; }
      if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        setError("Mật khẩu cần ít nhất 8 ký tự, gồm chữ cái và chữ số."); return;
      }
      if (new TextEncoder().encode(password).length > 72) {
        setError("Mật khẩu không được vượt quá 72 byte UTF-8."); return;
      }
      if (password !== confirmation) { setError("Hai mật khẩu không khớp nhau."); return; }
    }
    pending.current = true;
    setSubmitting(true);
    try {
      if (isRegister) await register(fullName.trim(), email.trim().toLowerCase(), password);
      else await login(email.trim().toLowerCase(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      pending.current = false;
      setSubmitting(false);
    }
  }

  if (user && !loading && !submitting) return <Navigate to={from} replace />;

  return (
    <section className="tmh-auth container" aria-labelledby="auth-title">
      <Link className="tmh-auth-back" to="/">← Quay lại cửa hàng</Link>
      <div className="tmh-auth-grid">
        <aside className="tmh-auth-intro">
          <p className="tmh-auth-eyebrow">THEMUZIHOUSE / ACCOUNT</p>
          <h2>Những điều thiết yếu<br />cho tổ ấm của bạn.</h2>
          <p>Một tài khoản để mua sắm và xem lại những đơn hàng của bạn.</p>
          <div className="tmh-auth-rule" aria-hidden="true" />
          <p className="tmh-auth-small">Sống đơn giản. Chọn điều phù hợp.</p>
        </aside>
        <div className="tmh-auth-content">
          <header>
            <p className="tmh-auth-eyebrow">{isRegister ? "CREATE ACCOUNT" : "WELCOME BACK"}</p>
            <h1 id="auth-title">{isRegister ? "Đăng ký tài khoản" : "Đăng nhập"}</h1>
            <p>{isRegister ? "Tạo tài khoản để bắt đầu mua sắm." : "Chào mừng bạn trở lại TheMuziHouse."}</p>
          </header>
          {!isRegister && !user && sessionExpired && (
            <p className="tmh-auth-error" role="alert">Phiên đăng nhập không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.</p>
          )}
          {!isRegister && !user && location.state?.passwordChanged === true && (
            <p className="tmh-auth-note" role="status" style={{ color: "#284638", marginBottom: 16 }}>Đổi mật khẩu thành công. Vui lòng đăng nhập bằng mật khẩu mới.</p>
          )}
          {loading && !submitting ? <p role="status" className="tmh-auth-note">Đang kiểm tra đăng nhập…</p> : (
            <form className="tmh-auth-form" onSubmit={handleSubmit}>
              <fieldset disabled={busy}>
                {isRegister && <label htmlFor="auth-name">Họ và tên<input id="auth-name" name="fullName" autoComplete="name" required minLength={2} maxLength={100} value={fullName} onChange={e => setFullName(e.target.value)} placeholder="Nguyễn Văn An" /></label>}
                <label htmlFor="auth-email">Email<input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={150} value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /></label>
                <div className="tmh-auth-password">
                  <label htmlFor="auth-password">Mật khẩu</label>
                  <div className="tmh-auth-password-row">
                    <input id="auth-password" name="password" type={visible ? "text" : "password"} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 8 : undefined} value={password} onChange={e => setPassword(e.target.value)} aria-describedby={isRegister ? "auth-password-hint" : undefined} />
                    <button type="button" aria-pressed={visible} onClick={() => setVisible(v => !v)}>{visible ? "Ẩn" : "Hiện"}</button>
                  </div>
                  {isRegister && <small id="auth-password-hint">Ít nhất 8 ký tự, có chữ cái và chữ số.</small>}
                </div>
                {isRegister && <label htmlFor="auth-confirm">Nhập lại mật khẩu<input id="auth-confirm" name="confirmPassword" type={visible ? "text" : "password"} autoComplete="new-password" required value={confirmation} onChange={e => setConfirmation(e.target.value)} /></label>}
                {error && <p className="tmh-auth-error" role="alert">{error}</p>}
                <button className="tmh-auth-primary" type="submit" disabled={busy}>{submitting ? "Đang xử lý…" : isRegister ? "Tạo tài khoản" : "Đăng nhập"}</button>
              </fieldset>
              <p className="tmh-auth-switch">{isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"} <Link to={isRegister ? "/login" : "/register"} state={{ from }}>{isRegister ? "Đăng nhập" : "Đăng ký"}</Link></p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
