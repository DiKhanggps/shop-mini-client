import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { getErrorMessage } from "../services/api";
import "../styles/auth-access.css";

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

// Let the browser decide whether to offer storage in its password manager.
async function offerPasswordSave(id: string, password: string) {
  try {
    const CredentialType = (window as Window & {
      PasswordCredential?: new (data: {id: string; password: string}) => Credential;
    }).PasswordCredential;
    if (window.isSecureContext && CredentialType && navigator.credentials?.store) {
      await navigator.credentials.store(new CredentialType({id, password}));
    }
  } catch { /* Password manager preferences must never block login. */ }
}

function Eye({open}:{open:boolean}) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>
    {open && <path d="M3 3L21 21" strokeWidth="2"/>}
  </svg>;
}

type Field = "fullName" | "email" | "password" | "confirmPassword";

export default function AuthForm({ mode }: { mode: "login" | "register" }) {
  const signup = mode === "register";
  const { user, loading, sessionExpired, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = returnPath(location.state);
  const [values, setValues] = useState({fullName:"", email:"", password:"", confirmPassword:""});
  const [touched, setTouched] = useState<Partial<Record<Field,boolean>>>({});
  const [shown, setShown] = useState<Partial<Record<Field,boolean>>>({});
  const [remember, setRemember] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const {fullName,email,password,confirmPassword} = values;
  const checks = [
    {label:"8 ký tự trở lên", ok:password.length>=8},
    {label:"Chữ cái", ok:/[a-z]/i.test(password)},
    {label:"Chữ số", ok:/\d/.test(password)}
  ];
  const errors: Partial<Record<Field,string>> = {};
  if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email="Nhập địa chỉ email hợp lệ.";
  if (!password) errors.password="Vui lòng nhập mật khẩu.";
  if (signup) {
    if (fullName.trim().length < 2) errors.fullName="Họ tên cần ít nhất 2 ký tự.";
    if (new TextEncoder().encode(password).length>72) errors.password="Mật khẩu vượt quá 72 byte UTF-8. Hãy rút ngắn mật khẩu.";
    else if (password && !checks.every(c=>c.ok)) errors.password="Mật khẩu chưa đủ các điều kiện bên dưới.";
    if (!confirmPassword) errors.confirmPassword="Nhập lại mật khẩu để xác nhận.";
    else if (confirmPassword!==password) errors.confirmPassword="Hai mật khẩu chưa khớp.";
  }
  const fields: Field[] = signup ? ["fullName","email","password","confirmPassword"] : ["email","password"];
  const ids = {fullName:"auth-name", email:"auth-email", password:"auth-password", confirmPassword:"auth-confirm"};
  const labels = {fullName:"Họ và tên", email:"Email", password:"Mật khẩu", confirmPassword:"Nhập lại mật khẩu"};
  const hints = {fullName:"Nhập họ và tên",email:"ban@example.com",password:signup?"Tạo mật khẩu":"Nhập mật khẩu",confirmPassword:"Xác nhận mật khẩu"};
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || loading) return;
    setError("");
    const first = fields.find(f=>errors[f]);
    if (first) {
      setTouched({fullName:true,email:true,password:true,confirmPassword:true});
      document.getElementById(ids[first])?.focus();
      return;
    }
    pending.current=true;
    setSubmitting(true);
    try {
      if (signup) await register(fullName.trim(),email.trim().toLowerCase(),password);
      else {
        const id = email.trim().toLowerCase();
        await login(id, password, remember);
        if (remember) void offerPasswordSave(id, password);
      }
      navigate(from,{replace:true});
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      pending.current=false;
      setSubmitting(false);
    }
  }
  if (user && !loading && !submitting) return <Navigate to={from} replace />;
  return <section className={'muzi-access'+(signup?' is-signup':'')} aria-labelledby="auth-title">
    <Link className="ma-back" to="/"><span aria-hidden="true">←</span> Quay lại cửa hàng</Link>
    <div className="ma-layout">
      <aside className="ma-photo" aria-hidden="true">
        <img src={signup?"/images/ikea-demo/dining.jpg":"/images/ikea-demo/reading.jpg"} alt=""/>
        <div><strong>TheMuziHouse</strong><p>{signup?"Cùng nhau vun đắp tổ ấm.":"Sống giản đơn. Chọn điều phù hợp."}</p></div>
      </aside>
      <div className="ma-body">
        <h1 id="auth-title">{signup?"Tạo tài khoản":"Đăng nhập"}</h1>
        <p className="ma-intro">{signup?"Lưu sản phẩm yêu thích và theo dõi đơn hàng.":"Chào mừng bạn trở lại TheMuziHouse."}</p>
        {!signup && sessionExpired && <p role="alert" className="ma-message">Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.</p>}
        {!signup && location.state?.passwordChanged===true && <p role="status" className="ma-message ma-success">Đã đổi mật khẩu. Vui lòng đăng nhập bằng mật khẩu mới.</p>}
        {loading && !submitting ? <p role="status">Đang kiểm tra phiên đăng nhập…</p> :
        <form noValidate onSubmit={handleSubmit} aria-busy={submitting}>
          <fieldset disabled={submitting}>
            {fields.map(f=>{
              const secret=f==="password" || f==="confirmPassword";
              const id=ids[f];
              const problem=(touched[f] || (f==="confirmPassword" && !!confirmPassword)) && errors[f];
              const rules=signup && f==="password";
              return <div key={f} className="ma-field">
                <label htmlFor={id}>{labels[f]}</label>
                <div className="ma-control">
                  <input id={id} name={f} required type={secret&&!shown[f]?"password":f==="email"?"email":"text"}
                    autoComplete={secret?(signup?"new-password":"current-password"):f==="fullName"?"name":signup?"email":"username"}
                    maxLength={f==="fullName"?100:f==="email"?150:undefined}
                    placeholder={hints[f]} value={values[f]} aria-invalid={!!problem}
                    aria-describedby={[problem?id+"-err":"",rules?"ma-rules":""].filter(Boolean).join(" ")||undefined}
                    onBlur={()=>setTouched(prev=>({...prev,[f]:true}))}
                    onChange={e=>{setValues({...values,[f]:e.target.value});setError("");}}/>
                  {secret && <button className="ma-eye" type="button" aria-label={(shown[f]?"Ẩn ":"Hiện ")+(f==="password"?"mật khẩu":"mật khẩu xác nhận")}
                    onClick={()=>setShown(prev=>({...prev,[f]:!prev[f]}))}><Eye open={!!shown[f]}/></button>}
                </div>
                {problem && <p className="ma-error" id={id+"-err"} role="alert">{problem}</p>}
                {rules && <div id="ma-rules">{checks.map(c=><span className={c.ok?"met":""} key={c.label}>
                  <b aria-hidden="true">{c.ok?"✓":"○"}</b> {c.label}</span>)}</div>}
                {f==="confirmPassword" && confirmPassword && password===confirmPassword && <small role="status">Mật khẩu trùng khớp.</small>}
              </div>;
            })}
            {!signup && <label className="ma-remember">
              <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)}/>
              <span>Ghi nhớ đăng nhập trên thiết bị này
                {remember && <small>Trình duyệt có thể hỏi bạn có muốn lưu mật khẩu.</small>}
              </span>
            </label>}
            {error && <p className="ma-message" role="alert">{error}</p>}
            <button className="ma-submit" type="submit">{submitting?"Đang xử lý…":signup?"Tạo tài khoản":"Đăng nhập"}</button>
          </fieldset>
          <p className="ma-switch">{signup?"Đã có tài khoản?":"Chưa có tài khoản?"} <Link to={signup?"/login":"/register"} state={{from}}>{signup?"Đăng nhập":"Đăng ký ngay"}</Link></p>
        </form>}
      </div>
    </div>
  </section>;
}
