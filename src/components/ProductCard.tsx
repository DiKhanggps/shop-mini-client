import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";

type Props = {
  product: Product;
  onAdd: (product: Product) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: number) => void;
};

export default function ProductCard({
  product,
  onAdd,
  isFavorite = false,
  onToggleFavorite,
}: Props) {
  const outOfStock = product.stock === 0;

  return (
    <article className={`product-card ${outOfStock ? "is-out" : ""}`}>
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} loading="lazy" />
        <span className="card-tag">{product.category}</span>
        {outOfStock && <span className="badge-out">Hết hàng</span>}

        <button
          type="button"
          className={`fav-btn ${isFavorite ? "active" : ""}`}
          onClick={() => onToggleFavorite?.(product.id)}
          aria-label={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          title={isFavorite ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill={isFavorite ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="product-body">
        <h3 className="product-title" title={product.name}>
          {product.name}
        </h3>

        <div className="product-meta">
          <p className="product-price">{formatPrice(product.price)}</p>
        </div>

        <button
          type="button"
          className="btn-add"
          disabled={outOfStock}
          onClick={() => onAdd(product)}
        >
          {outOfStock ? "Hết hàng" : "+ Thêm vào giỏ"}
        </button>
      </div>
    </article>
  );
}