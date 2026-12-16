import { useEffect, useRef, useState } from "react";
import { installScrollReveal } from "../utils/scrollReveal";
import { Link, useNavigate, useOutletContext, useSearchParams } from "react-router";

import PromoBanner from "../components/PromoBanner";
import SearchBar from "../components/SearchBar";
import ProductList from "../components/ProductList";
import ShopByCategory from "../components/ShopByCategory";
import ShopTheLook from "../components/ShopTheLook";
import RecentlyViewed from "../components/RecentlyViewed";
import BestSellers, { getBestSellers, hasSalesData } from "../components/BestSellers";
import type { RankedProduct } from "../components/BestSellers";
import { getAllProducts, getProductPage } from "../services/productService";
import type { ProductPage, ProductQuery } from "../services/productService";
import Pagination from "../components/Pagination";
import type { SortOrder } from "../utils/product";
import type { CategoryState } from "../services/categoryService";
import { positiveInt, readPage, writePage } from "../utils/catalogSearchParams";

export default function HomePage() {
  const scrollRevealRoot = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = scrollRevealRoot.current;
    if (!root) return;
    return installScrollReveal(root);
  }, []);

  const catalog = useOutletContext<CategoryState>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const keyword = searchParams.get("q") || "";
  // Prefer the canonical categoryId; older navigation links still use category names.
  const rawCategoryId = searchParams.get("categoryId");
  const legacyCategory = searchParams.get("category") || "";
  const selectedCategory = rawCategoryId !== null
    ? catalog.categories.find(item => item.id === positiveInt(rawCategoryId))
    : catalog.categories.find(item => item.name === legacyCategory);
  const category = selectedCategory?.name ?? (rawCategoryId === null ? legacyCategory : "");
  const hasCategoryFilter = rawCategoryId !== null || Boolean(legacyCategory);
  const categoryId = selectedCategory?.id;
  const urlTag = searchParams.get("tag") || "";

  const [products, setProducts] = useState<RankedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = () => { setLoading(true); setError(""); setAttempt(value => value + 1); };

  const urlSort = searchParams.get("sort");
  const sort: SortOrder | "" = urlSort === "price_asc" ? "asc" : urlSort === "price_desc" ? "desc" : "";
  const inStockOnly = searchParams.get("inStockOnly") === "true";
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    getAllProducts(controller.signal)
      .then((data) => { if (!controller.signal.aborted) setProducts(data); })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [attempt]);

  // useSearchParams reads browser history, refresh and shared links; navigate writes
  // the query with a catalog anchor so the existing Layout does not jump to the hero.
  const updateFilters = (mutate: (next: URLSearchParams) => void, anchor = "#catalog") => {
    const next = new URLSearchParams(searchParams);
    mutate(next);
    writePage(next, 1);
    navigate({ pathname: "/", search: next.toString(), hash: anchor });
  };

  const handleCategoryChange = (nextCategory: string) => {
    const selected = catalog.categories.find(item => item.name === nextCategory);
    setShowFavoritesOnly(false);
    updateFilters(next => {
      next.delete("category");
      next.delete("tag");
      if (selected) next.set("categoryId", String(selected.id));
      else next.delete("categoryId");
    });
  };

  const handleSortChange = (value: SortOrder | "") => updateFilters(next => {
    if (value) next.set("sort", value === "asc" ? "price_asc" : "price_desc");
    else next.delete("sort");
  });
  const handleInStockChange = (checked: boolean) => updateFilters(next => {
    if (checked) next.set("inStockOnly", "true");
    else next.delete("inStockOnly");
  });
  const handleFavoritesOnly = () => {
    setShowFavoritesOnly(prev => !prev);
    if (readPage(searchParams) > 1) updateFilters(() => {});
  };

  const handleToggleFavorite = (productId: number) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };


  const christmasProducts = products.filter(p => p.image.startsWith("/images/christmas-2026/"));
  const christmasPicks = ["noel-02.jpg", "noel-05.jpg", "noel-08.jpg", "noel-07.jpg"].flatMap(file => christmasProducts.filter(p => p.image.endsWith(`/${file}`)));
  const salesReady = hasSalesData(products);
  const rankedProducts = salesReady ? getBestSellers(products) : [];
  const editorialNames = ["Ghế bập bênh thư giãn", "Máy khuếch tán tinh dầu siêu âm", "Quạt đối lưu không khí", "Sôcôla Tiramisu"];
  const editorialProducts = editorialNames.flatMap(name => products.filter(p => p.name === name));

  const tag = urlTag === "christmas" || urlTag === "new" || urlTag === "bestseller" ? urlTag : undefined;
  const selectedSort = sort === "asc" ? "price_asc" : sort === "desc" ? "price_desc"
    : urlSort === "newest" || urlSort === "bestseller" ? urlSort
    : tag === "bestseller" ? "bestseller" : "newest";
  const filterKey = JSON.stringify({ keyword, category, categoryId, tag, sort: selectedSort, inStockOnly, ids: showFavoritesOnly ? favorites : undefined });
  const page = readPage(searchParams);
  const [pageResult, setPageResult] = useState<{ key: string; data?: ProductPage; error?: string } | null>(null);
  const [pageAttempt, setPageAttempt] = useState(0);
  const requestKey = JSON.stringify([filterKey, page, pageAttempt]);
  const current = pageResult?.key === requestKey ? pageResult : null;
  const categoryPending = hasCategoryFilter && !categoryId && catalog.loading;
  const categoryInvalid = hasCategoryFilter && !categoryId && !catalog.loading;
  const search = searchParams.toString();
  useEffect(() => {
    if (categoryPending || categoryInvalid) return;
    const controller = new AbortController();
    const filters = JSON.parse(filterKey) as ProductQuery;
    const query: ProductQuery = { keyword: filters.keyword?.trim().slice(0, 200), categoryId: filters.categoryId,
      tag: filters.tag, sort: filters.sort, inStockOnly: filters.inStockOnly, ids: filters.ids, page, limit: 8 };
    const timer = window.setTimeout(() => {
      getProductPage(query, controller.signal).then(data => {
        if (controller.signal.aborted) return;
        if (page > data.totalPages) {
          const next = new URLSearchParams(search);
          writePage(next, data.totalPages);
          navigate({ pathname: "/", search: next.toString(), hash: "#featured" }, { replace: true });
          return;
        }
        setPageResult({ key: requestKey, data });
      }).catch(error => {
        if (!controller.signal.aborted) setPageResult({ key: requestKey, error: error instanceof Error ? error.message : "Không tải được sản phẩm." });
      });
    }, 400);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [filterKey, page, requestKey, categoryPending, categoryInvalid, search, navigate]);
  const changePage = (next: number) => {
    const params = new URLSearchParams(searchParams);
    writePage(params, next);
    navigate({ pathname: "/", search: params.toString(), hash: "#featured" });
  };
  const catalogError = categoryInvalid ? (catalog.error || "Danh mục không tồn tại.") : current?.error || "";

  const getSectionTitle = () => {
    if (showFavoritesOnly) return "Sản phẩm yêu thích";
    if (urlTag === "christmas") return "Bộ sưu tập Giáng sinh";
    if (urlTag === "new") return "Hàng mới về";
    if (urlTag === "bestseller") return "Sản phẩm bán chạy";
    if (category && category !== "Tất cả") return category;
    return "Bộ sưu tập sản phẩm";
  };

  return (
    <>
      <PromoBanner />
      <div className="container home-content" ref={scrollRevealRoot}>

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

      {!keyword && !hasCategoryFilter && !urlTag && christmasPicks.length > 0 && !loading && !error && <section className="editor-picks christmas-feature" aria-label="Bộ sưu tập Giáng sinh"><div className="section-heading"><div><span className="eyebrow">CHRISTMAS COLLECTION 2026</span><h2>Giáng sinh, ấm áp từ những điều nhỏ.</h2><p>Ly tách, đĩa sứ và những món đồ trang trí cho mùa lễ.</p></div><Link className="text-link" to="/?tag=christmas#catalog">Xem cả {christmasProducts.length} sản phẩm →</Link></div><ProductList title="Gợi ý cho mùa Giáng sinh" items={christmasPicks} loading={loading} error={error} onRetry={retry} favorites={favorites} onToggleFavorite={handleToggleFavorite}/></section>}
      <ShopByCategory catalog={catalog} products={products} productsReady={!loading && !error} />
      {!keyword && !hasCategoryFilter && !urlTag && <section className="editor-picks"><div className="section-heading"><div><span className="eyebrow">LỰA CHỌN CỦA THEMUZIHOUSE</span><h2>Cho những phút thảnh thơi</h2></div><a href="#featured" className="text-link">Xem tất cả sản phẩm</a></div><ProductList title="Gợi ý cho tổ ấm" items={editorialProducts} loading={loading} error={error} onRetry={retry} favorites={favorites} onToggleFavorite={handleToggleFavorite}/></section>}
      {!keyword && !hasCategoryFilter && !urlTag && <BestSellers products={rankedProducts} loading={loading} error={error || (!loading && !salesReady ? "API chưa cung cấp dữ liệu số lượng bán. Vui lòng kiểm tra Backend." : "")} onRetry={retry} favorites={favorites} onToggleFavorite={handleToggleFavorite} />}
      {!keyword && !hasCategoryFilter && !urlTag && <ShopTheLook products={products} loading={loading} error={error} onRetry={retry} />}
      <div className="collection-intro" id="catalog"><span className="eyebrow">KHÁM PHÁ CỬA HÀNG</span><h2>{urlTag === "christmas" ? "Giáng sinh tại TheMuziHouse" : "Những điều thiết yếu"}</h2><p>{urlTag === "christmas" ? "Đồ bàn ăn, trang trí và ánh sáng cho mùa lễ." : "Tìm món đồ phù hợp với nhịp sống của bạn."}</p>{urlTag === "christmas" && <Link className="text-link" to="/#catalog">Xem tất cả sản phẩm</Link>}</div>
      <SearchBar
        category={category}
        sort={sort}
        inStockOnly={inStockOnly}
        showFavoritesOnly={showFavoritesOnly}
        favoriteCount={favorites.length}
        categories={catalog.categories.map(item => item.name)}
        onCategoryChange={handleCategoryChange}
        onSortChange={handleSortChange}
        onInStockChange={handleInStockChange}
        onToggleFavoritesOnly={handleFavoritesOnly}
      />

      <div id="featured">
        <ProductList
          title={getSectionTitle()}
          items={current?.data?.items ?? []}
          total={current?.data?.total}
          loading={!categoryInvalid && !current}
          error={catalogError}
          onRetry={() => { if (catalog.error) catalog.retry(); setPageAttempt(value => value + 1); }}
          emptyMessage={urlTag === "bestseller" && !keyword && !category && !inStockOnly && !showFavoritesOnly ? "Chưa có sản phẩm từ đơn hàng đã hoàn tất." : "Hãy thay đổi từ khóa hoặc bỏ bớt bộ lọc."}
          emptyAction={<button className="system-retry" type="button" onClick={() => { setShowFavoritesOnly(false); navigate({pathname: "/", hash: "#catalog"}); }}>Xóa bộ lọc</button>}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
        {current?.data && <Pagination page={current.data.page} totalPages={current.data.totalPages} onChange={changePage} />}
      </div>

      {!keyword && !hasCategoryFilter && !urlTag && !loading && !error && <RecentlyViewed products={products} favorites={favorites} onToggleFavorite={handleToggleFavorite} />}

      <section className="story-strip"><img src="/images/muji/product-3-4.jpg" alt="Góc phòng khách với ghế gỗ và ánh sáng tự nhiên" loading="lazy"/><div><span className="eyebrow">SỐNG CHẬM CÙNG THEMUZIHOUSE</span><h2>Nhà là nơi ta được<br/><em>là chính mình.</em></h2><p>Không cần quá nhiều để thấy đủ đầy. Chỉ cần những món đồ bạn yêu, trong một không gian thuộc về bạn.</p><Link to="/about" className="btn-outline">Câu chuyện của chúng mình</Link></div></section>
      </div>
    </>
  );
}