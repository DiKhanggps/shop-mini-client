import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { ApiError, getErrorMessage, TOKEN_KEY } from "../services/api";
import { changePassword } from "../services/authService";
import { validatePasswordDraft } from "../utils/passwordValidation";
import type { PasswordDraft } from "../utils/passwordValidation";
import "../styles/auth-page.css";
import "../styles/change-password.css";

const fields = [
  { key: "currentPassword", label: "Mật khẩu hiện tại", autocomplete: "current-password" },
  { key: "newPassword", label: "Mật khẩu mới", autocomplete: "new-password" },
  { key: "confirmation", label: "Nhập lại mật khẩu mới", autocomplete: "new-password" },
] as const;
type Field = keyof PasswordDraft;

export default function ChangePasswordPage({ embedded = false }: { embedded?: boolean }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [draft, setDraft] = useState<PasswordDraft>({ currentPassword: "", newPassword: "", confirmation: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [visible, setVisible] = useState<Partial<Record<Field, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const [currentError, setCurrentError] = useState("");
  const pending = useRef(false);
  const errors = validatePasswordDraft(draft);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    setSubmitted(true);
    setServerError("");
    setCurrentError("");
    const firstError = fields.find(field => errors[field.key]);
    if (firstError) {
      document.getElementById(`change-${firstError.key}`)?.focus();
      return;
    }
    const token = localStorage.getItem(TOKEN_KEY);
    pending.current = true;
    setBusy(true);
    try {
      await changePassword(draft.currentPassword, draft.newPassword);
      // Không đăng xuất một phiên mới được tạo trong lúc request đang xử lý.
      if (token && localStorage.getItem(TOKEN_KEY) === token) {
        logout();
        navigate("/login", { replace: true, state: { passwordChanged: true } });
      }
      setDraft({ currentPassword: "", newPassword: "", confirmation: "" });
    } catch (error) {
      if (error instanceof ApiError && error.status === 400 && error.message === "Mật khẩu hiện tại không đúng") {
        setCurrentError(error.message);
        document.getElementById("change-currentPassword")?.focus();
      } else {
        setServerError(getErrorMessage(error));
      }
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <section className={embedded ? "tmh-change-password ac-embedded-security" : "tmh-auth container tmh-change-password"} aria-labelledby="change-password-title">
    {!embedded && <Link className="tmh-auth-back" to="/account">← Thông tin tài khoản</Link>}
    <div className="tmh-auth-grid">
      {!embedded && <aside className="tmh-auth-intro">
        <p className="tmh-auth-eyebrow">THEMUZIHOUSE / SECURITY</p>
        <h2>Bảo mật tài khoản</h2>
        <p>Chọn mật khẩu mới khác với mật khẩu đang sử dụng.</p>
        <div className="tmh-auth-rule" aria-hidden="true" />
        <p className="tmh-auth-small">{user?.email}</p>
      </aside>}
      <div className="tmh-auth-content">
        <header><h1 id="change-password-title">Đổi mật khẩu</h1><p>Sau khi đổi thành công, bạn sẽ đăng nhập lại bằng mật khẩu mới.</p></header>
        <form className="tmh-auth-form" noValidate onSubmit={submit}>
          <fieldset disabled={busy}>
            {fields.map(field => {
              const key = field.key;
              const error = (key === "currentPassword" && currentError) || ((submitted || touched[key]) ? errors[key] : undefined);
              const id = `change-${key}`;
              return <div className="tmh-auth-password" key={key}>
                <label htmlFor={id}>{field.label} *</label>
                <div className="tmh-auth-password-row">
                  <input id={id} name={key} type={visible[key] ? "text" : "password"} autoComplete={field.autocomplete} required value={draft[key]}
                    aria-invalid={!!error} aria-describedby={`${id}-hint ${id}-error`}
                    onBlur={() => setTouched(old => ({ ...old, [key]: true }))}
                    onChange={event => { const value = event.target.value; setDraft(old => ({ ...old, [key]: value })); setTouched(old => ({ ...old, [key]: true })); setServerError(""); if (key === "currentPassword") setCurrentError(""); }} />
                  <button type="button" aria-label={`${visible[key] ? "Ẩn" : "Hiện"} ${field.label.toLowerCase()}`} aria-pressed={!!visible[key]} onClick={() => setVisible(old => ({ ...old, [key]: !old[key] }))}>{visible[key] ? "Ẩn" : "Hiện"}</button>
                </div>
                <small id={`${id}-hint`}>{key === "newPassword" ? "Ít nhất 8 ký tự, có chữ cái và chữ số, tối đa 72 byte UTF-8." : ""}</small>
                <span id={`${id}-error`} className="tmh-password-field-error" aria-live="polite">{error || ""}</span>
              </div>;
            })}
            {serverError && <p className="tmh-auth-error" role="alert">{serverError}</p>}
            <button className="tmh-auth-primary" type="submit" disabled={busy}>{busy ? "Đang cập nhật…" : "Lưu mật khẩu mới"}</button>
            <Link className="tmh-auth-back tmh-password-cancel" to="/account">Hủy thay đổi</Link>
          </fieldset>
        </form>
      </div>
    </div>
  </section>;
}
