import type { Product } from "../data/products";
import ProductCard from "./ProductCard";

type Props = {
  title: string;
  items: Product[];
  favorites?: number[];
  onToggleFavorite?: (productId: number) => void;
};

export default function ProductList({
  title,
  items,
  favorites = [],
  onToggleFavorite,
}: Props) {
  return (
    <section className="product-section">
      <h2>{title}</h2>
      {items.length === 0 ? (
        <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <div className="product-grid">
          {items.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              isFavorite={favorites.includes(item.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  );
}