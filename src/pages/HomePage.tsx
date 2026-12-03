import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import Banner from "../components/Banner";
import PromoBanner from "../components/PromoBanner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import Partners from "../components/Partners";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts, getCategories } from "../utils/product";
import type { SortOrder } from "../utils/product";

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get("q") || "";
  const urlCategory = searchParams.get("category") || "";
  const urlTag = searchParams.get("tag") || "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState(urlCategory);
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    setCategory(urlCategory);
  }, [urlCategory]);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    const next = new URLSearchParams(searchParams);
    if (nextCategory && nextCategory !== "Tất cả") {
      next.set("category", nextCategory);
    } else {
      next.delete("category");
    }
    next.delete("tag");
    setSearchParams(next, { replace: true });
  };

  const handleToggleFavorite = (productId: number) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  if (loading) return <p className="container status">Đang tải sản phẩm...</p>;
  if (error) return <p className="container status error">{error}</p>;

  const filteredByBase = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
  });

  const visibleProducts = filteredByBase.filter((p) => {
    if (inStockOnly && p.stock === 0) return false;
    if (showFavoritesOnly && !favorites.includes(p.id)) return false;
    if (urlTag === "new" && p.id < 9) return false;
    if (urlTag === "bestseller" && p.stock > 15) return false;
    return true;
  });

  const getSectionTitle = () => {
    if (showFavoritesOnly) return "Sản phẩm yêu thích";
    if (urlTag === "new") return "Hàng mới về";
    if (urlTag === "bestseller") return "Sản phẩm bán chạy";
    if (category && category !== "Tất cả") return category;
    return "Bộ sưu tập sản phẩm";
  };

  return (
    <div className="container">
      <Banner />
      <PromoBanner />

      <section className="usp-strip" aria-label="Cam kết dịch vụ">
        <div className="usp-item">
          <div className="usp-icon-box" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <div className="usp-text">
            <strong>Thiết kế không nhãn hiệu</strong>
            <p>Tối giản công năng, bền bỉ theo năm tháng</p>
          </div>
        </div>

        <div className="usp-item">
          <div className="usp-icon-box" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="1" y="3" width="15" height="13" rx="2" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          </div>
          <div className="usp-text">
            <strong>Miễn phí vận chuyển</strong>
            <p>Cho đơn hàng nội thành từ 500.000đ</p>
          </div>
        </div>

        <div className="usp-item">
          <div className="usp-icon-box" aria-hidden="true">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </div>
          <div className="usp-text">
            <strong>Đổi trả linh hoạt 30 ngày</strong>
            <p>Hỗ trợ kiểm tra hàng trước khi thanh toán</p>
          </div>
        </div>
      </section>

      <SearchBar
        category={category}
        sort={sort}
        inStockOnly={inStockOnly}
        showFavoritesOnly={showFavoritesOnly}
        favoriteCount={favorites.length}
        categories={getCategories(products)}
        onCategoryChange={handleCategoryChange}
        onSortChange={setSort}
        onInStockChange={setInStockOnly}
        onToggleFavoritesOnly={() => setShowFavoritesOnly((prev) => !prev)}
      />

      <div id="featured">
        <ProductList
          title={getSectionTitle()}
          items={visibleProducts}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      </div>

      <Partners />
    </div>
  );
}