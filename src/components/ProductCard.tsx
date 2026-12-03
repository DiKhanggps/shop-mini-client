import { Link } from "react-router";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";

type Props = {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: number) => void;
};

export default function ProductCard({ product, isFavorite = false, onToggleFavorite }: Props) {
  const { add } = useCart();
  const outOfStock = product.stock === 0;

  return (
    <div className="product-card">
      <div className="product-thumb-wrap">
        <Link to={`/products/${product.id}`}>
          <img src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {onToggleFavorite && (
          <button
            type="button"
            className={`fav-btn ${isFavorite ? "active" : ""}`}
            onClick={() => onToggleFavorite(product.id)}
            aria-label="Yêu thích"
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-title-link">
          <h3>{product.name}</h3>
        </Link>
        <p className="product-price">{product.price.toLocaleString("vi-VN")} đ</p>
        {outOfStock && <span className="badge-out">Hết hàng</span>}
        <button
          type="button"
          className="btn"
          disabled={outOfStock}
          onClick={() => add(product)}
        >
          {outOfStock ? "Hết hàng" : "+ Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}