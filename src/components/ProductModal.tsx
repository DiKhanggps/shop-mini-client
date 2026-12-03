import { useEffect, useState } from "react";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: number) => void;
  onAddMultiple: (product: Product, quantity: number) => void;
  onClose: () => void;
};

export default function ProductModal({
  product,
  isFavorite,
  onToggleFavorite,
  onAddMultiple,
  onClose,
}: Props) {
  const [quantity, setQuantity] = useState(1);
  const outOfStock = product.stock === 0;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleConfirmAdd = () => {
    if (outOfStock) return;
    onAddMultiple(product, quantity);
    onClose();
  };

  return (
    <>
      <div className="modal-backdrop" onClick={onClose} />
      <div
        className="product-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-product-title"
      >
        <button
          type="button"
          className="icon-btn modal-close-btn"
          onClick={onClose}
          aria-label="Đóng chi tiết sản phẩm"
        >
          ✕
        </button>

        <div className="modal-grid">
          <div className="modal-image-box">
            <img src={product.image} alt={product.name} />
            {outOfStock && <span className="badge-out">Hết hàng</span>}
          </div>

          <div className="modal-content">
            <span className="modal-category">{product.category}</span>
            <h2 id="modal-product-title" className="modal-title">
              {product.name}
            </h2>
            <p className="modal-price">{formatPrice(product.price)}</p>

            <p className="modal-desc">
              Thiết kế tối giản đặc trưng từ TheMuziHouse, chú trọng tính ứng dụng bền bỉ
              trong sinh hoạt hằng ngày. Chất liệu chọn lọc thân thiện, bề mặt hoàn thiện
              tinh tế, dễ dàng phối hợp với mọi không gian sống.
            </p>

            <ul className="modal-specs">
              <li>
                <span>Tình trạng:</span>
                <strong>{outOfStock ? "Tạm hết hàng" : "Sẵn sàng giao hàng"}</strong>
              </li>
              <li>
                <span>Chính sách:</span>
                <strong>Đổi trả miễn phí trong 30 ngày</strong>
              </li>
            </ul>

            <div className="modal-actions">
              {!outOfStock && (
                <div className="modal-qty">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                  >
                    −
                  </button>
                  <span>{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    disabled={quantity >= product.stock}
                  >
                    +
                  </button>
                </div>
              )}

              <button
                type="button"
                className="btn-modal-add"
                disabled={outOfStock}
                onClick={handleConfirmAdd}
              >
                {outOfStock
                  ? "Tạm hết hàng"
                  : `+ Thêm vào giỏ · ${formatPrice(product.price * quantity)}`}
              </button>

              <button
                type="button"
                className={`btn-modal-fav ${isFavorite ? "active" : ""}`}
                onClick={() => onToggleFavorite(product.id)}
                aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
                title={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}