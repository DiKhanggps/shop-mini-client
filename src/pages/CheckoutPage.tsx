import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { useCartAutoSync } from "../hooks/useCartAutoSync";
import { StatePanel } from "../components/SystemState";
import type { CustomerDetails } from "../services/orderService";
import { formatPrice } from "../utils/format";
import "../styles/checkout.css";
import "../styles/checkout-flow.css";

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
  const mounted = useRef(true);
  const submitting = useRef(false);
  const [customer, setCustomer] = useState<CustomerDetails>(() => ({ customerName: checkoutPending?.customerName ?? "", phone: checkoutPending?.phone ?? "", address: checkoutPending?.address ?? "" }));
  const [errors, setErrors] = useState<FieldErrors>({});
  const [sending, setSending] = useState(false);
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
  useCartAutoSync(chosen.length > 0 && !checkoutPending, busy || sending, refreshCart);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const change = (field: keyof CustomerDetails, value: string) => {
    setCustomer(prev => ({ ...prev, [field]: value }));
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || submitting.current) return;
    if (!checkoutPending) {
      const next = validate(customer);
      setErrors(next);
      const first = Object.keys(next)[0];
      if (first) { formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus(); return; }
      if (!chosen.length || unavailable) return;
    }
    submitting.current = true;
    setSending(true);
    try {
      const result = await submitOrder(customer, selectedIds);
      if (result && mounted.current) navigate(`/orders/${result.id}`, { replace: true });
    } finally { submitting.current = false; if (mounted.current) setSending(false); }
  };

  if (!checkoutPending && !chosen.length && !sending) return <div className="container order-flow"><StatePanel title="Chưa chọn sản phẩm để thanh toán" message="Quay lại giỏ hàng để chọn món đồ bạn muốn mua."><Link className="system-browse" to="/cart">Về giỏ hàng</Link></StatePanel></div>;
  return <div className="container order-flow">
    <nav className="flow-steps" aria-label="Tiến trình mua hàng"><Link to="/cart">01 Giỏ hàng</Link><span aria-hidden="true">/</span><span aria-current="step">02 Thanh toán</span><span aria-hidden="true">/</span><span>03 Xác nhận</span></nav>
    <header className="flow-heading"><p className="flow-eyebrow">THEMUZIHOUSE / CHECKOUT</p><h1>Thanh toán</h1><p>Kiểm tra thông tin giao hàng và các sản phẩm đã chọn.</p></header>
    {checkoutPending && <p className="flow-notice" role="alert">Đơn hàng đang chờ xác nhận. Hãy kiểm tra lại cùng yêu cầu để tránh tạo trùng đơn.</p>}
    {syncNotice && !checkoutPending && <p className="flow-notice" role="status">{syncNotice}</p>}
    {syncError && !checkoutPending && <div className="flow-notice" role="alert">Chưa thể đồng bộ toàn bộ giỏ hàng. Sản phẩm đã chọn sẽ được xác minh trước khi đặt hàng. <button type="button" className="link-btn" disabled={locked} onClick={() => void refreshCart()}>Thử lại</button></div>}
    <div className="flow-grid">
      <form ref={formRef} className="flow-panel" onSubmit={handleSubmit} noValidate>
        <h2>Thông tin giao hàng</h2>
        <fieldset className="checkout-fields" disabled={locked}>
          <label htmlFor="checkout-name">Họ và tên<input id="checkout-name" name="customerName" autoComplete="name" required maxLength={100} value={customer.customerName} aria-invalid={Boolean(errors.customerName)} aria-describedby={errors.customerName ? "checkout-name-error" : undefined} onChange={e => change("customerName", e.target.value)} />{errors.customerName && <small id="checkout-name-error" className="flow-error">{errors.customerName}</small>}</label>
          <label htmlFor="checkout-phone">Số điện thoại<input id="checkout-phone" name="phone" autoComplete="tel-national" required type="tel" inputMode="numeric" maxLength={10} value={customer.phone} aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "checkout-phone-error" : undefined} onChange={e => change("phone", e.target.value)} />{errors.phone && <small id="checkout-phone-error" className="flow-error">{errors.phone}</small>}</label>
          <label htmlFor="checkout-address" className="checkout-address">Địa chỉ giao hàng<textarea id="checkout-address" name="address" autoComplete="street-address" required rows={3} maxLength={255} value={customer.address} aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "checkout-address-error" : undefined} onChange={e => change("address", e.target.value)} />{errors.address && <small id="checkout-address-error" className="flow-error">{errors.address}</small>}</label>
        </fieldset>
        <section className="flow-payment"><h2>Phương thức thanh toán</h2><p><strong>Thanh toán khi nhận hàng (COD)</strong></p><p>Thanh toán cho đơn hàng khi nhận sản phẩm.</p></section>
        {!checkoutPending && unavailable && <p role="alert" className="flow-error">Có sản phẩm không khả dụng. Vui lòng quay lại giỏ hàng để điều chỉnh.</p>}
        {checkoutError && <p role="alert" className="flow-error">{checkoutError}</p>}
        <button type="submit" className="flow-primary flow-full" disabled={busy || sending || (!checkoutPending && (!chosen.length || unavailable))}>{sending ? "Đang xử lý…" : busy ? "Đang kiểm tra…" : checkoutPending ? "Kiểm tra lại đơn hàng" : `Đặt hàng · ${formatPrice(total)}`}</button>
        <p className="flow-muted">Giá và tình trạng hàng được xác minh trên máy chủ trước khi tạo đơn.</p>
        <Link to="/cart" className="back-link">← Quay lại giỏ hàng</Link>
      </form>
      <aside className="flow-panel flow-summary"><h2>Đơn hàng ({count} sản phẩm)</h2>
        <ul className="flow-items">{lines.map(item => <li key={item.id}>{item.image && <img src={item.image} alt=""/>}<div><span>{item.name}</span><small>Số lượng: {item.qty}</small></div><strong>{formatPrice(item.price * item.qty)}</strong></li>)}</ul>
        <div className="flow-total"><span>Tổng tiền sản phẩm</span><strong aria-live="polite">{formatPrice(total)}</strong></div>
        <p className="flow-muted">Các sản phẩm chưa chọn vẫn được giữ trong giỏ hàng.</p>
      </aside>
    </div>
  </div>;
}
