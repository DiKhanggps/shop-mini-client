import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import ProductCard from "./ProductCard";
import { ProductSkeleton, StatePanel } from "./SystemState";
import "../styles/best-sellers.css";

export type RankedProduct = Product & { soldQuantity?: number };

export function hasSalesData(products: RankedProduct[]): boolean {
  return products.every(p => typeof p.soldQuantity === "number" && Number.isSafeInteger(p.soldQuantity) && p.soldQuantity >= 0);
}

export function getBestSellers(products: RankedProduct[]): RankedProduct[] {
  return products.filter(p => typeof p.soldQuantity === "number" && Number.isSafeInteger(p.soldQuantity) && p.soldQuantity > 0)
    .sort((a, b) => (b.soldQuantity ?? 0) - (a.soldQuantity ?? 0) || a.id - b.id);
}

type Props = {
  products: RankedProduct[];
  loading: boolean;
  error: string;
  onRetry: () => void;
  favorites: number[];
  onToggleFavorite: (id: number) => void;
};

export default function BestSellers({ products, loading, error, onRetry, favorites, onToggleFavorite }: Props) {
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ prev: false, next: false });
  const shown = products.slice(0, 8);
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdges({ prev: el.scrollLeft > 2, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener("scroll", update, { passive: true });
    update();
    return () => { observer.disconnect(); el.removeEventListener("scroll", update); };
  }, [loading, error, shown.length]);

  function move(direction: number) {
    const el = rail.current;
    if (!el) return;
    el.scrollBy({ left: direction * el.clientWidth, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return <section className="best-sellers" aria-labelledby="best-sellers-title">
    <div className="best-sellers-heading">
      <div><span className="eyebrow">THỐNG KÊ BÁN HÀNG</span><h2 id="best-sellers-title">Sản phẩm bán chạy</h2><p>Thống kê theo số lượng từ các đơn hàng đã hoàn tất.</p></div>
      {!loading && !error && shown.length > 0 && <div className="best-sellers-actions">
        <Link className="best-sellers-link" to="/?tag=bestseller#catalog">Xem tất cả <span aria-hidden="true">→</span></Link>
        <div className="best-sellers-controls">
          <button type="button" onClick={() => move(-1)} disabled={!edges.prev} aria-label="Sản phẩm trước" aria-controls="best-sellers-rail">←</button>
          <button type="button" onClick={() => move(1)} disabled={!edges.next} aria-label="Sản phẩm tiếp theo" aria-controls="best-sellers-rail">→</button>
        </div>
      </div>}
    </div>
    {loading ? <ProductSkeleton /> : error ? <StatePanel kind="error" title="Không tải được sản phẩm bán chạy" message={error} onRetry={onRetry} /> : shown.length === 0 ? <div className="best-sellers-empty"><p>Chưa có dữ liệu bán hàng hoàn tất.</p><Link className="best-sellers-link" to="/#catalog">Khám phá bộ sưu tập <span aria-hidden="true">→</span></Link></div> : <div id="best-sellers-rail" className="best-sellers-rail" ref={rail} role="region" aria-label="Danh sách sản phẩm bán chạy" tabIndex={0}>
      {shown.map((product, index) => <div className="best-sellers-item" key={product.id}>
        <div className="best-sellers-rank"><span>{String(index + 1).padStart(2, "0")}</span><span>Đã bán {product.soldQuantity?.toLocaleString("vi-VN")}</span></div>
        <ProductCard product={product} isFavorite={favorites.includes(product.id)} onToggleFavorite={onToggleFavorite} />
      </div>)}
    </div>}
  </section>;
}
