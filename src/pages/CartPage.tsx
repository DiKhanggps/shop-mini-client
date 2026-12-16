import { useState } from "react";
import { useCartAutoSync } from "../hooks/useCartAutoSync";
import { Link, useNavigate } from "react-router";
import { useCart } from "../hooks/useCart";
import { BrowseLink, StatePanel } from "../components/SystemState";
import "../styles/checkout.css";
import "../styles/checkout-flow.css";
import "../styles/cart-selection.css";

const formatPrice = (price: number) => price.toLocaleString("vi-VN") + " đ";

export default function CartPage() {
  const { items, selectedIds, selectItems, updateQty, remove, clear, refreshCart, busy, syncError, syncNotice, checkoutPending, receipt, dismissReceipt } = useCart();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  const navigate = useNavigate();
  const cartLocked = busy || Boolean(checkoutPending);
  const chosen = new Set(checkoutPending ? checkoutPending.items.map(item => item.productId) : selectedIds);
  const selected = items.filter(item => chosen.has(item.id));
  const selectedCount = checkoutPending ? checkoutPending.items.reduce((sum, item) => sum + item.quantity, 0) : selected.reduce((sum, item) => sum + item.qty, 0);
  const selectedTotal = checkoutPending ? checkoutPending.items.reduce((sum, item) => sum + item.expectedUnitPrice * item.quantity, 0) : selected.reduce((sum, item) => sum + item.price * item.qty, 0);
  const allSelected = items.length > 0 && selected.length === items.length;
  const unavailable = selected.some(item => item.stock <= 0 || item.qty > item.stock || item.qty > 99);
  useCartAutoSync(items.length > 0 && !checkoutPending, busy, refreshCart);

  if (receipt && items.length === 0 && !checkoutPending) {
    return <div className="container cart-page"><section className="checkout-panel checkout-success" role="status">
      <h2>Giỏ hàng của bạn đang trống</h2>
      <p>Đơn hàng #{receipt.id} đã được ghi nhận.</p>
      <Link to={`/orders/${receipt.id}`} className="btn-outline">Xem đơn hàng</Link>{" "}
      <Link to="/" className="back-link" onClick={dismissReceipt}>Tiếp tục mua sắm</Link>
    </section></div>;
  }
  if (checkoutPending && items.length === 0) {
    return <div className="container cart-page"><StatePanel title="Đơn hàng đang chờ xác nhận" message="Kiểm tra lại cùng yêu cầu để tránh đặt trùng."><Link to="/checkout" className="system-browse">Kiểm tra đơn hàng</Link></StatePanel></div>;
  }

  if (items.length === 0 && !checkoutPending) {
    return <div className="container"><StatePanel title="Giỏ hàng của bạn đang trống" message="Hãy chọn thêm vài sản phẩm tối giản cho không gian sống nhé."><BrowseLink /></StatePanel></div>;
  }

  return (
    <div className="container cart-page">
      <div className="cart-page-head">
        <h2>Giỏ hàng ({items.length} mặt hàng)</h2>
        <button
          type="button"
          className="clear-cart-btn"
          disabled={cartLocked}
          onClick={() => setConfirmClearOpen(true)}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
            <path d="M10 11v6" />
            <path d="M14 11v6" />
            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
          </svg>
          <span>Xóa hết</span>
        </button>
      </div>

      {receipt && !checkoutPending && <section className="cart-partial-receipt" role="status">
        <div><strong>Đặt hàng thành công! #{receipt.id}</strong><p>Tổng đơn: {formatPrice(receipt.total)}. Các sản phẩm chưa chọn vẫn nằm trong giỏ hàng.</p></div>
        <Link to={`/orders/${receipt.id}`} className="back-link">Xem đơn hàng →</Link>
        <button type="button" className="link-btn" onClick={dismissReceipt}>Đóng</button>
      </section>}
      {(busy || syncError || syncNotice || unavailable) && !checkoutPending && (
        <div className="cart-sync-status" aria-live="polite" style={{ marginBottom: "16px" }}>
          {busy && <p className="system-inline-loading"><span aria-hidden="true" className="system-spinner"/>Đang kiểm tra giỏ hàng…</p>}
          {syncNotice && <p role="status">{syncNotice}</p>}
          {syncError && <>
            <p role="alert" className="system-inline-error">{syncError} Chưa thể xác minh toàn bộ giỏ hàng. Các sản phẩm được chọn sẽ được kiểm tra lại khi đặt hàng.</p>
            <button type="button" className="btn-outline" disabled={cartLocked} onClick={() => void refreshCart()}>Thử lại</button>
          </>}
          {unavailable && <p role="alert">Có sản phẩm đã chọn hết hàng hoặc vượt tồn kho. Hãy điều chỉnh số lượng hoặc bỏ chọn sản phẩm đó.</p>}
        </div>
      )}
      <div className="cart-selection-toolbar">
        <label className="cart-select-control">
          <input type="checkbox" checked={allSelected} disabled={cartLocked}
            ref={node => { if (node) node.indeterminate = selected.length > 0 && !allSelected; }}
            onChange={e => selectItems(e.target.checked ? items.map(item => item.id) : [])} />
          <span>Chọn tất cả ({items.length} mặt hàng)</span>
        </label>
        <span className="cart-selection-count" aria-live="polite">Đã chọn {selectedCount} sản phẩm</span>
      </div>
      <table className="cart-table cart-table-selectable">
        <thead>
          <tr>
            <th>Sản phẩm</th>
            <th>Đơn giá</th>
            <th>Số lượng</th>
            <th>Thành tiền</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className={chosen.has(item.id) ? "is-selected" : undefined}>
              <td>
                <div className="cart-table-product">
                  <label className="cart-select-control cart-select-line">
                    <input type="checkbox" aria-label={`Chọn ${item.name} để thanh toán`} checked={chosen.has(item.id)} disabled={cartLocked}
                      onChange={e => selectItems(e.target.checked ? [...selectedIds, item.id] : selectedIds.filter(id => id !== item.id))} />
                  </label>
                  <img src={item.image} alt={item.name} />
                  <div><Link to={`/products/${item.id}`}>{item.name}</Link><p className="detail-stock">{item.stock > 0 ? "Còn hàng" : "Hết hàng hoặc ngừng bán"}</p>{item.stock > 0 && item.qty > Math.min(item.stock, 99) && <p className="system-inline-error">Số lượng đã chọn vượt giới hạn. Vui lòng giảm số lượng.</p>}</div>
                </div>
              </td>
              <td>{formatPrice(item.price)}</td>
              <td>
                <div className="qty">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    disabled={cartLocked}
                    aria-label="Giảm số lượng"
                  >
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    disabled={cartLocked || item.qty >= Math.min(item.stock, 99)}
                    aria-label="Tăng số lượng"
                  >
                    +
                  </button>
                </div>
              </td>
              <td>
                <strong>{formatPrice(item.price * item.qty)}</strong>
              </td>
              <td>
                <button
                  type="button"
                  className="link-btn"
                  disabled={cartLocked}
                  onClick={() => remove(item.id)}
                >
                  Xóa
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="cart-summary">
        <Link to="/" className="back-link">
          ← Tiếp tục mua sắm
        </Link>
        <div className="cart-summary-right">
          <span>Tạm tính ({selectedCount} sản phẩm đã chọn):</span>
          <strong aria-live="polite">{formatPrice(selectedTotal)}</strong>

        </div>
      </div>

      <div className="cart-checkout-next">
        <p aria-live="polite">{checkoutPending ? "Có yêu cầu đang chờ xác nhận. Hãy kiểm tra lại cùng yêu cầu." : selected.length ? "Chỉ các sản phẩm đã chọn được chuyển sang thanh toán." : "Chọn ít nhất một sản phẩm để tiếp tục."}</p>
        <button type="button" className="flow-primary" disabled={busy || (!checkoutPending && (unavailable || !selected.length))} onClick={() => navigate("/checkout")}>
          {checkoutPending ? "Kiểm tra đơn đang chờ" : `Tiến hành thanh toán (${selectedCount})`} <span aria-hidden="true">→</span>
        </button>
      </div>

      {confirmClearOpen && (
        <>
          <div
            className="modal-backdrop"
            onClick={() => setConfirmClearOpen(false)}
          />
          <div
            className="confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-clear-title"
          >
            <div className="confirm-icon" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </div>
            <h3 id="confirm-clear-title">Xóa hết giỏ hàng?</h3>
            <p>
              Tất cả <strong>{items.length} sản phẩm</strong> trong giỏ hàng sẽ bị
              xóa và không thể hoàn tác. Bạn có chắc chắn muốn tiếp tục?
            </p>
            <div className="confirm-actions">
              <button
                type="button"
                className="btn-confirm-cancel"
                onClick={() => setConfirmClearOpen(false)}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="btn-confirm-danger"
                disabled={cartLocked}
                onClick={() => {
                  clear();
                  setConfirmClearOpen(false);
                }}
              >
                Xóa hết
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}