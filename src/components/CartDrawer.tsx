import { useLayoutEffect, useRef } from "react";
import { useCartAutoSync } from "../hooks/useCartAutoSync";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";
import "../styles/cart-drawer.css";

const money = (value: number) => value.toLocaleString("vi-VN") + " đ";

export default function CartDrawer({ onClose }: { onClose: () => void }) {
  const { items, count, total, busy, syncError, syncNotice, checkoutPending, refreshCart,
    updateQty, remove, toastMessage, toastKind, clearToast } = useCart();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const locked = busy || Boolean(checkoutPending);
  const unavailable = items.some(item => item.stock <= 0 || item.qty > item.stock || item.qty > 99);

  // Native modal dialog traps focus and makes the page behind it inert.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previous = document.activeElement;
    const x = window.scrollX;
    const y = window.scrollY;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    window.scrollTo({ left: x, top: y, behavior: "instant" });
    return () => {
      if (dialog.open) dialog.close();
      if (previous instanceof HTMLElement && previous !== document.body && previous.isConnected) {
        previous.focus({ preventScroll: true });
      } else {
        document.querySelector<HTMLElement>(".header .cart-btn")?.focus({ preventScroll: true });
      }
    };
  }, []);

  useCartAutoSync(items.length > 0 && !checkoutPending, busy, refreshCart);

  return (
    <dialog ref={dialogRef} id="cart-drawer" className="cart-drawer" aria-labelledby="cart-drawer-title"
      onCancel={event => { event.preventDefault(); onClose(); }}
      onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="cart-drawer-panel">
        <header className="cart-drawer-head">
          <div><p className="cart-drawer-eyebrow">THEMUZIHOUSE / GIỎ HÀNG</p>
            <h2 id="cart-drawer-title">Giỏ hàng <span>({count})</span></h2></div>
          <button ref={closeRef} type="button" className="cart-drawer-close" onClick={onClose} aria-label="Đóng giỏ hàng">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
          </button>
        </header>
        <div className="cart-drawer-body">
          {checkoutPending && <p className="cart-drawer-notice" role="alert">Có đơn hàng đang chờ xác nhận. Hãy mở trang giỏ hàng để kiểm tra lại cùng yêu cầu, không tạo đơn mới.</p>}
          {!checkoutPending && (busy || syncError || syncNotice) && <div aria-live="polite">
            {busy && <p className="system-inline-loading"><span className="system-spinner" aria-hidden="true"/>Đang kiểm tra giỏ hàng…</p>}
            {syncNotice && <p className="cart-drawer-notice" role="status">{syncNotice}</p>}
            {syncError && <>
              <p role="alert" className="cart-drawer-notice">{syncError} Chưa thể xác minh giá và tồn kho.</p>
              <button type="button" className="cart-drawer-text-button" disabled={locked} onClick={() => void refreshCart()}>Thử lại</button>
            </>}
          </div>}
          {toastMessage && <div className={`cart-drawer-feedback${toastKind === "warning" ? " is-warning" : ""}`} role={toastKind === "warning" ? "alert" : "status"}>
            <span>{toastMessage}</span><button type="button" onClick={clearToast} aria-label="Đóng thông báo">×</button>
          </div>}
          {items.length === 0 ? <div className="cart-drawer-empty">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.1" aria-hidden="true"><path d="M5 7h14l1 14H4L5 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/></svg>
            <h3>Giỏ hàng đang trống</h3><p>Khám phá những món đồ giản dị cho mỗi ngày.</p>
            <button type="button" className="cart-drawer-outline" onClick={onClose}>Tiếp tục mua sắm</button>
          </div> : <ul className="cart-drawer-items">
            {items.map(item => <li key={item.id} className="cart-drawer-item">
              <div className="cart-drawer-image"><img src={item.image} alt="" loading="lazy"/></div>
              <div className="cart-drawer-info">
                <Link className="cart-drawer-name" to={`/products/${item.id}`} onClick={onClose}>{item.name}</Link>
                <p className="cart-drawer-unit">{money(item.price)}</p>
                <p className={`cart-drawer-stock${item.stock <= 0 || item.qty > item.stock ? " is-unavailable" : ""}`}>{item.stock > 0 ? item.qty > Math.min(item.stock, 99) ? "Vui lòng giảm số lượng" : "Còn hàng" : "Hết hàng hoặc ngừng bán"}</p>
                <div className="cart-drawer-line-actions">
                  <div className="cart-drawer-qty" role="group" aria-label={`Số lượng ${item.name}`}>
                    <button type="button" disabled={locked || item.qty <= 1} onClick={() => void updateQty(item.id, item.qty - 1)} aria-label={`Giảm số lượng ${item.name}`}>−</button>
                    <span aria-live="polite">{item.qty}</span>
                    <button type="button" disabled={locked || item.qty >= Math.min(item.stock, 99)} onClick={() => void updateQty(item.id, item.qty + 1)} aria-label={`Tăng số lượng ${item.name}`}>+</button>
                  </div>
                  <button type="button" className="cart-drawer-remove" disabled={locked} onClick={() => remove(item.id)} aria-label={`Xóa ${item.name}`}>Xóa</button>
                </div>
                <strong className="cart-drawer-line-total">{money(item.price * item.qty)}</strong>
              </div>
            </li>)}
          </ul>}
        </div>
        <footer className="cart-drawer-foot">
          <div className="cart-drawer-total"><span>Tạm tính</span><strong>{money(total)}</strong></div>
          <p>Giá và tồn kho sẽ được kiểm tra lại trước khi đặt hàng.</p>
          {unavailable && <p className="cart-drawer-notice">Vui lòng điều chỉnh sản phẩm không khả dụng trong giỏ hàng.</p>}
          <Link className="cart-drawer-primary" to="/cart" onClick={onClose}>{checkoutPending ? "Kiểm tra đơn đang chờ" : "Xem giỏ hàng & thanh toán"}<span aria-hidden="true">→</span></Link>
          <button type="button" className="cart-drawer-outline" onClick={onClose}>Tiếp tục mua sắm</button>
        </footer>
      </div>
    </dialog>
  );
}
