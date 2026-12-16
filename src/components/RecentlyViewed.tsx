import { useEffect, useState } from "react";
import type { Product } from "../data/products";
import ProductCard from "./ProductCard";
import { clearRecentlyViewed, getRecentlyViewed, RECENTLY_VIEWED_EVENT, RECENTLY_VIEWED_KEY, resolveRecentlyViewed } from "../utils/recentlyViewed";
import "../styles/recently-viewed.css";

type Props = {
  products: Product[];
  favorites: number[];
  onToggleFavorite: (id: number) => void;
};

export default function RecentlyViewed({ products, favorites, onToggleFavorite }: Props) {
  const [ids, setIds] = useState(getRecentlyViewed);

  useEffect(() => {
    const refresh = () => setIds(getRecentlyViewed());
    const onStorage = (event: StorageEvent) => {
      if (event.key === RECENTLY_VIEWED_KEY || event.key === null) refresh();
    };
    window.addEventListener(RECENTLY_VIEWED_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    refresh();
    return () => {
      window.removeEventListener(RECENTLY_VIEWED_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const viewed = resolveRecentlyViewed(ids, products);
  // No fabricated history, no archived products, and no stale cached prices.
  if (!viewed.length) return null;

  return (
    <section className="recently-viewed" aria-labelledby="recently-viewed-title">
      <div className="recently-viewed-heading">
        <div>
          <span className="eyebrow">GỢI NHỚ NHỮNG LỰA CHỌN</span>
          <h2 id="recently-viewed-title">Sản phẩm đã xem gần đây</h2>
          <p>Quay lại những món đồ bạn từng quan tâm.</p>
        </div>
        <button className="recently-viewed-clear" type="button" onClick={clearRecentlyViewed}>Xóa lịch sử xem</button>
      </div>
      <div className="recently-viewed-rail" role="region" aria-label="Danh sách sản phẩm đã xem, cuộn ngang để xem thêm" tabIndex={0}>
        {viewed.map(product => (
          <div className="recently-viewed-item" key={product.id}>
            <ProductCard product={product} isFavorite={favorites.includes(product.id)} onToggleFavorite={onToggleFavorite} />
          </div>
        ))}
      </div>
    </section>
  );
}
