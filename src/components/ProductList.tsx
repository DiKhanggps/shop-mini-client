import ProductCard from "./ProductCard";
import type { Product } from "../data/products";

type Props = {
  title: string;
  items: Product[];
  onAdd: (product: Product) => void;
  favorites?: number[];
  onToggleFavorite?: (productId: number) => void;
};

export default function ProductList({
  title,
  items,
  onAdd,
  favorites = [],
  onToggleFavorite,
}: Props) {
  return (
    <section>
      <h2 className="section-title">
        {title} <small>({items.length})</small>
      </h2>
      {items.length === 0 ? (
        <p className="empty">Không tìm thấy sản phẩm phù hợp.</p>
      ) : (
        <div className="product-grid">
          {items.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              onAdd={onAdd}
              isFavorite={favorites.includes(p.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </section>
  );
}