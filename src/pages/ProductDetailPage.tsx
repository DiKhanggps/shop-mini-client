import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import type { Product } from "../data/products";
import { getProductById } from "../services/productService";
import { useCart } from "../hooks/useCart";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setLoading(true);
    setQuantity(1);
    getProductById(Number(id))
      .then((p) => setProduct(p))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="container status">Đang tải...</p>;
  if (!product) {
    return (
      <div className="container status">
        <p>Không tìm thấy sản phẩm.</p>
        <Link to="/" className="back-link">← Về trang chủ</Link>
      </div>
    );
  }

  const handleBuy = () => {
    add(product, quantity);
    navigate("/cart");
  };

  return (
    <div className="container">
      <div className="detail">
        <img src={product.image} alt={product.name} />
        <div className="detail-info">
          <span className="product-category">{product.category}</span>
          <h1>{product.name}</h1>
          <p className="product-price detail-price">
            {product.price.toLocaleString("vi-VN")} đ
          </p>
          <p className="detail-desc">
            {product.description || "Sản phẩm thiết kế tối giản, chất lượng cao từ TheMuziHouse."}
          </p>
          <p className="detail-stock">Còn lại: <strong>{product.stock}</strong> sản phẩm</p>
          {product.stock > 0 ? (
            <div className="detail-actions">
              <input
                type="number"
                min={1}
                max={product.stock}
                value={quantity}
                onChange={(e) => {
                  const val = Math.max(1, Math.min(product.stock, Number(e.target.value) || 1));
                  setQuantity(val);
                }}
              />
              <button type="button" className="btn" onClick={handleBuy}>
                Mua ngay
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => add(product, quantity)}
              >
                + Thêm vào giỏ
              </button>
            </div>
          ) : (
            <span className="badge-out">Hết hàng</span>
          )}
          <div style={{ marginTop: "20px" }}>
            <Link to="/" className="back-link">← Tiếp tục xem sản phẩm khác</Link>
          </div>
        </div>
      </div>
    </div>
  );
}