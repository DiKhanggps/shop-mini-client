import type { Product } from "../data/products";
import ProductCard from "./ProductCard";
import { ProductSkeleton, StatePanel } from "./SystemState";
import type { ReactNode } from "react";

type Props = {
  title: string;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  emptyMessage?: string;
  emptyAction?: ReactNode;
  items: Product[];
  total?: number;
  favorites?: number[];
  onToggleFavorite?: (productId: number) => void;
};

export default function ProductList({
  title,
  items, total,
  loading = false, error = "", onRetry, emptyMessage, emptyAction,
  favorites = [],
  onToggleFavorite,
}: Props) {
  return (
    <section className="product-section">
      <div className="product-section-head"><h2>{title}</h2><span>{loading ? "Đang tải…" : error ? "" : `${total ?? items.length} sản phẩm`}</span></div>
      {loading ? <ProductSkeleton /> : error ? (
        <StatePanel kind="error" title="Không tải được sản phẩm" message={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <StatePanel title="Không tìm thấy sản phẩm" message={emptyMessage ?? "Hãy thử từ khóa hoặc bộ lọc khác."}>{emptyAction}</StatePanel>
      ) : (
        <div className="product-grid" key={title}>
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