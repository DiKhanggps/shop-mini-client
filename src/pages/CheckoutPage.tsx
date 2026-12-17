import { addresses, accountKey, readLocal } from "../account/storage";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { useCartAutoSync } from "../hooks/useCartAutoSync";
import { StatePanel } from "../components/SystemState";
import { getMomoConfig } from "../services/orderService";
import type { CustomerDetails, PaymentMethod } from "../services/orderService";
import { formatPrice } from "../utils/format";
import "../styles/checkout.css";
import "../styles/checkout-flow.css";
import "../styles/checkout-v4.css";

type FieldErrors = Partial<Record<keyof CustomerDetails, string>>;
function validate(details: CustomerDetails): FieldErrors {
  const errors: FieldErrors = {};
  const name = details.customerName.trim(), phone = details.phone.trim(), address = details.address.trim();
  if (name.length < 2 || name.length > 100) errors.customerName = "Nhập họ tên từ 2 đến 100 ký tự.";
  if (!/^0\d{9}$/.test(phone)) errors.phone = "Nhập số điện thoại gồm 10 chữ số, bắt đầu bằng 0.";
  if (address.length < 5 || address.length > 255) errors.address = "Nhập địa chỉ từ 5 đến 255 ký tự.";
  return errors;
}

export default function CheckoutPage() {
  const { items, selectedIds, checkoutPending, busy, syncError, syncNotice, checkoutError, refreshCart, submitOrder } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const mounted = useRef(true);
  const submitting = useRef(false);
  const savedAddresses = addresses(readLocal(accountKey(user?.id ?? null, "addresses")));
  const [customer, setCustomer] = useState<CustomerDetails>(() => checkoutPending ? {customerName:checkoutPending.customerName, phone:checkoutPending.phone, address:checkoutPending.address} : savedAddresses[0] ? {customerName:savedAddresses[0].customerName,phone:savedAddresses[0].phone,address:savedAddresses[0].address} : {customerName:user?.fullName??"",phone:"",address:""});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
  const [paymentMethod,setPaymentMethod] = useState<PaymentMethod>(checkoutPending?.paymentMethod ?? "cod");
  const [momoEnabled,setMomoEnabled] = useState(false);
  const [configLoading,setConfigLoading] = useState(true);
  const [configError,setConfigError] = useState(false);
  useEffect(()=>{const ctrl=new AbortController();getMomoConfig(ctrl.signal).then(value=>{if(!ctrl.signal.aborted)setMomoEnabled(value.qrEnabled===true);}).catch(()=>{if(!ctrl.signal.aborted)setConfigError(true);}).finally(()=>{if(!ctrl.signal.aborted)setConfigLoading(false);});return()=>ctrl.abort();},[]);
  const method=checkoutPending ? checkoutPending.paymentMethod ?? "cod" : paymentMethod;
  const formRef = useRef<HTMLFormElement>(null);
  const chosen = items.filter(item => selectedIds.includes(item.id));
  const lines = checkoutPending ? checkoutPending.items.map(line => {
    const item = items.find(p => p.id === line.productId);
    return { id: line.productId, name: item?.name ?? `Sản phẩm #${line.productId}`, image: item?.image, qty: line.quantity, price: line.expectedUnitPrice };
  }) : chosen;
  const count = lines.reduce((sum, item) => sum + item.qty, 0);
  const total = lines.reduce((sum, item) => sum + item.qty * item.price, 0);
  const unavailable = chosen.some(item => item.stock <= 0 || item.qty > Math.min(item.stock, 99));
  const locked = busy || sending || Boolean(checkoutPending);
  const momoUnavailable=method!=="cod" && !checkoutPending && (method!=="momo_qr" || !momoEnabled || total<=0);
  useCartAutoSync(chosen.length > 0 && !checkoutPending, busy || sending, refreshCart);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const change = (field: keyof CustomerDetails, value: string) => {
    setCustomer(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: validate({...customer,[field]:value})[field] }));
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || submitting.current) return;
    if (!checkoutPending) {
      const next = validate(customer);
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) { formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
      if (!chosen.length || unavailable || momoUnavailable) return;
    }
    submitting.current = true;
    setSending(true);
    try {
      const result = await submitOrder(customer, selectedIds, method);
      if (result && mounted.current) navigate(`/orders/${result.id}`, { replace: true, state: { justPlaced: result.paymentMethod === "cod" || !result.paymentMethod } });
    } finally { submitting.current = false; if (mounted.current) setSending(false); }
  };

  if (!checkoutPending && !chosen.length && !sending) return <div className="container order-flow"><StatePanel title="Chưa chọn sản phẩm để thanh toán" message="Quay lại giỏ hàng để chọn món đồ bạn muốn mua."><Link className="system-browse" to="/cart">Về giỏ hàng</Link></StatePanel></div>;
  return <div className="container order-flow tmh-checkout-v4">
    <nav className="tmh-checkout-steps" aria-label="Tiến trình mua hàng"><Link to="/cart"><b>✓</b> Giỏ hàng</Link><span aria-hidden="true" className="tmh-step-line"/><span aria-current="step"><b>02</b> Thanh toán</span><span aria-hidden="true" className="tmh-step-line"/><span><b>03</b> Xác nhận</span></nav>
    <header className="flow-heading"><p className="flow-eyebrow">THEMUZIHOUSE / CHECKOUT</p><h1>Hoàn tất đơn hàng</h1><p>Kiểm tra thông tin nhận hàng và chọn phương thức thanh toán phù hợp.</p></header>
    {checkoutPending && <p className="flow-notice" role="alert">Đơn hàng đang chờ xác nhận. Hãy kiểm tra lại cùng yêu cầu để tránh tạo trùng đơn.</p>}
    {syncNotice && !checkoutPending && <p className="flow-notice" role="status">{syncNotice}</p>}
    {syncError && !checkoutPending && <div className="flow-notice" role="alert">Chưa thể đồng bộ toàn bộ giỏ hàng. Sản phẩm đã chọn sẽ được xác minh trước khi đặt hàng. <button type="button" className="link-btn" disabled={locked} onClick={() => void refreshCart()}>Thử lại</button></div>}
    <div className="flow-grid">
      <form ref={formRef} className="flow-panel" onSubmit={handleSubmit} noValidate>
        <h2><span className="tmh-section-number">01</span> Thông tin giao hàng</h2><p className="tmh-checkout-hint">Các trường có dấu * là bắt buộc.</p>
        <fieldset className="checkout-fields" disabled={locked}>
          {savedAddresses.length>0 && !checkoutPending && <label>Địa chỉ đã lưu<select className="ac-checkout-select" defaultValue="" onChange={e=>{const a=savedAddresses.find(v=>v.id===e.target.value);if(a){setCustomer({customerName:a.customerName,phone:a.phone,address:a.address});setErrors({});}}}><option value="">Chọn địa chỉ khác</option>{savedAddresses.map(a=><option value={a.id} key={a.id}>{a.customerName} – {a.address}</option>)}</select></label>}
          <label htmlFor="checkout-name">Họ và tên *<input id="checkout-name" name="customerName" autoComplete="name" required maxLength={100} value={customer.customerName} aria-invalid={Boolean(errors.customerName)} aria-describedby={errors.customerName ? "checkout-name-error" : undefined} onChange={e => change("customerName", e.target.value)} />{errors.customerName && <small id="checkout-name-error" className="flow-error">{errors.customerName}</small>}</label>
          <label htmlFor="checkout-phone">Số điện thoại *<input id="checkout-phone" name="phone" autoComplete="tel-national" required type="tel" inputMode="numeric" maxLength={10} value={customer.phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "checkout-phone-error" : undefined} onChange={e => change("phone", e.target.value)} />{errors.phone && <small id="checkout-phone-error" className="flow-error">{errors.phone}</small>}</label>
          <label htmlFor="checkout-address" className="checkout-address">Địa chỉ giao hàng *<textarea id="checkout-address" name="address" autoComplete="street-address" required rows={3} maxLength={255} value={customer.address} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "checkout-address-error" : undefined} onChange={e => change("address", e.target.value)} />{errors.address && <small id="checkout-address-error" className="flow-error">{errors.address}</small>}</label>
        </fieldset>
        <fieldset className="tmh-payment-options" disabled={locked}><legend><span className="tmh-section-number">02</span> Phương thức thanh toán</legend>
          <label className={`tmh-payment-option ${method==="cod"?"is-selected":""}`}><input type="radio" name="paymentMethod" value="cod" checked={method==="cod"} onChange={()=>setPaymentMethod("cod")}/><span className="tmh-pay-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="6" width="18" height="12" rx="1"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h1m10 0h1"/></svg></span><span><strong>Thanh toán khi nhận hàng</strong><small>Thanh toán khi nhận sản phẩm (COD).</small></span></label>
          <label className={`tmh-payment-option ${method==="momo_qr"?"is-selected":""}`}><input type="radio" name="paymentMethod" value="momo_qr" checked={method==="momo_qr"} disabled={!momoEnabled || total<=0} onChange={()=>setPaymentMethod("momo_qr")}/><span className="tmh-pay-momo" aria-hidden="true">MoMo</span><span><strong>Chuyển tiền qua MoMo QR</strong><small>{configLoading?"Đang kiểm tra cấu hình…":configError?"Không kiểm tra được QR; hãy tải lại trang.":!momoEnabled?"Cửa hàng chưa cung cấp mã QR nhận tiền.":"Chuyển tiền thật qua QR. Đơn được xử lý sau khi Admin đối soát."}</small></span></label>
        </fieldset>
        {!checkoutPending && unavailable && <p role="alert" className="flow-error">Có sản phẩm không khả dụng. Vui lòng quay lại giỏ hàng để điều chỉnh.</p>}
        {checkoutError && <p role="alert" className="flow-error">{checkoutError}</p>}
        <button type="submit" className="flow-primary flow-full" disabled={busy || sending || (!checkoutPending && (!chosen.length || unavailable || momoUnavailable))}>{sending ? "Đang xử lý…" : busy ? "Đang kiểm tra…" : checkoutPending ? "Kiểm tra lại đơn hàng" : `${method !== "cod" ? "Tạo đơn và xem QR MoMo" : "Đặt hàng"} · ${formatPrice(total)}`}</button>
        <p className="flow-muted tmh-checkout-safe">Giá và tồn kho được xác minh trên máy chủ. {method!=="cod"?"Đơn chỉ được xử lý sau khi giao dịch được xác minh.":"Không yêu cầu thanh toán trước."}</p>
        <Link to="/cart" className="back-link">← Quay lại giỏ hàng</Link>
      </form>
      <aside className="flow-panel flow-summary"><header className="tmh-summary-heading"><h2>Đơn hàng <small>({count} sản phẩm)</small></h2><Link to="/cart">Chỉnh sửa</Link></header>
        <ul className="flow-items">{lines.map(item => <li key={item.id}>{item.image && <img src={item.image} alt=""/>}<div><span>{item.name}</span><small>Số lượng: {item.qty}</small></div><strong>{formatPrice(item.price * item.qty)}</strong></li>)}</ul>
        <div className="tmh-summary-line"><span>Tạm tính</span><strong>{formatPrice(total)}</strong></div><div className="flow-total"><span>Tổng tiền sản phẩm</span><strong aria-live="polite">{formatPrice(total)}</strong></div>
        <p className="flow-muted">Các sản phẩm chưa chọn vẫn được giữ trong giỏ hàng.</p>
      </aside>
    </div>
  </div>;
}
