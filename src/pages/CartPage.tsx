import { useState } from "react";
import { Link } from "react-router";
import { useCart } from "../hooks/useCart";

const formatPrice = (price: number) => price.toLocaleString("vi-VN") + " đ";

export default function CartPage() {
  const { items, total, updateQty, remove, clear } = useCart();
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  if (items.length === 0) {
    return (
      <div className="container status">
        <h2>Giỏ hàng của bạn đang trống</h2>
        <p>Hãy chọn thêm vài sản phẩm tối giản cho không gian sống nhé.</p>
        <Link to="/" className="btn-outline" style={{ textDecoration: "none" }}>
          ← Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="container cart-page">
      <div className="cart-page-head">
        <h2>Giỏ hàng ({items.length} sản phẩm)</h2>
        <button
          type="button"
          className="clear-cart-btn"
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
          <span>Xóa tất cả</span>
        </button>
      </div>

      <table className="cart-table">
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
            <tr key={item.id}>
              <td>
                <div className="cart-table-product">
                  <img src={item.image} alt={item.name} />
                  <Link to={`/products/${item.id}`}>{item.name}</Link>
                </div>
              </td>
              <td>{formatPrice(item.price)}</td>
              <td>
                <div className="qty">
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty - 1)}
                    aria-label="Giảm số lượng"
                  >
                    -
                  </button>
                  <span>{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => updateQty(item.id, item.qty + 1)}
                    disabled={item.qty >= item.stock}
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
          <span>Tổng cộng:</span>
          <strong>{formatPrice(total)}</strong>
          <button
            type="button"
            className="btn-modal-add"
            onClick={() => {
              alert("Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại TheMuziHouse.");
              clear();
            }}
          >
            Thanh toán
          </button>
        </div>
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
            <h3 id="confirm-clear-title">Xóa toàn bộ giỏ hàng?</h3>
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
                onClick={() => {
                  clear();
                  setConfirmClearOpen(false);
                }}
              >
                Xóa tất cả
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}