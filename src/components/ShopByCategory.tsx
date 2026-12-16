import { useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import type { CategoryState } from "../services/categoryService";
import { StatePanel } from "./SystemState";
import "../styles/shop-by-category.css";

// Optional art direction only. Categories and counts always come from the API.
const editorialImages: Readonly<Record<string, string>> = {
  "Nội thất": "/images/muji/product-3-5.jpg",
  "Gia dụng": "/images/muji/product-6-6.jpg",
  "Phòng ngủ": "/images/muji/product-2-studio-2.jpg",
  "Phòng tắm": "/khan det.webp",
  "Điện tử": "/images/muji/product-8-2.jpg",
  "Thực phẩm": "/images/muji/product-13-2.jpg",
};

function Arrow() {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>;
}

function CategoryImage({ image }: { image?: string }) {
  const [failed, setFailed] = useState(false);
  return <div className="shop-category-media">
    {image && !failed ? <img src={image} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)}/> :
      <span className="shop-category-placeholder" aria-hidden="true"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.25"><path d="m8 16 16-9 16 9v17l-16 9-16-9zM8 16l16 9 16-9M24 25v17"/></svg></span>}
  </div>;
}

export default function ShopByCategory({ catalog, products, productsReady }: {
  catalog: CategoryState;
  products: Product[];
  productsReady: boolean;
}) {
  const grouped = new Map<string, Product[]>();
  for (const product of products) {
    const group = grouped.get(product.category) ?? [];
    group.push(product);
    grouped.set(product.category, group);
  }
  return <section className="shop-category-section" aria-labelledby="category-heading">
    <div className="shop-category-heading">
      <div>
        <span className="eyebrow">TÌM THEO DANH MỤC</span>
        <h2 id="category-heading">Đồ dùng cho mỗi ngày</h2>
        <p>Những lựa chọn giản dị cho từng không gian sống.</p>
      </div>
      <Link className="shop-category-browse" to="/#catalog">Đến bộ sưu tập <Arrow /></Link>
    </div>
    {catalog.loading ? <div role="status" aria-label="Đang tải danh mục">
      <span className="system-sr-only">Đang tải danh mục...</span>
      <div className="shop-category-grid" aria-hidden="true">
        {Array.from({ length: 6 }, (_, index) => <div className="shop-category-skeleton" key={index}>
          <div className="system-skeleton shop-category-skeleton-image"/>
          <div className="system-skeleton system-skeleton-line"/>
          <div className="system-skeleton system-skeleton-line short"/>
        </div>)}
      </div>
    </div> : catalog.error ? <StatePanel kind="error" title="Không tải được danh mục" message={catalog.error} onRetry={catalog.retry}/> : catalog.categories.length === 0 ? <StatePanel title="Chưa có danh mục" message="Cửa hàng sẽ cập nhật danh mục sau." onRetry={catalog.retry}/> :
      <div className="shop-category-grid">
        {catalog.categories.map(category => {
          const items = grouped.get(category.name) ?? [];
          const preferred = Object.hasOwn(editorialImages, category.name) ? editorialImages[category.name] : undefined;
          // Use the chosen editorial image only if it still belongs to an active product.
          const hasPreferred = preferred && items.some(item => item.image === preferred || item.images?.includes(preferred));
          const image = hasPreferred ? preferred : items.find(item => item.image)?.image;
          return <Link className="shop-category-card" key={category.id} to={`/category/${encodeURIComponent(category.name)}`}>
            <CategoryImage key={image ?? "empty"} image={image}/>
            <div className="shop-category-caption">
              <div className="shop-category-label">
                <h3>{category.name}</h3>
                <span className="shop-category-count">{productsReady ? `${items.length} sản phẩm` : "Khám phá danh mục"}</span>
              </div>
              <span className="shop-category-arrow"><Arrow /></span>
            </div>
          </Link>;
        })}
      </div>}
  </section>;
}
