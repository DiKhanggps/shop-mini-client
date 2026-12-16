import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams, useSearchParams } from "react-router";
import ProductList from "../components/ProductList";
import { BrowseLink, ProductSkeleton, StatePanel } from "../components/SystemState";
import type { ProductPage } from "../services/productService";
import Pagination from "../components/Pagination";
import type { CategoryState } from "../services/categoryService";
import { getProductPage } from "../services/productService";
import { readPage, writePage } from "../utils/catalogSearchParams";

type ProductResult = { attempt: number; categoryId: number; page: number; data?: ProductPage; error: string };

export default function CategoryPage() {
  const { name } = useParams();
  // React Router already decodes route parameters.
  const categoryName = name || "";
  const catalog = useOutletContext<CategoryState>();
  const category = catalog.categories.find(item => item.name === categoryName);
  const categoryId = category?.id;
  const [searchParams, setSearchParams] = useSearchParams();
  const page = readPage(searchParams);
  const search = searchParams.toString();
  const [attempt, setAttempt] = useState(0);
  const retry = () => setAttempt(value => value + 1);
  const [result, setResult] = useState<ProductResult | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    if (categoryId === undefined) return;
    const controller = new AbortController();
    getProductPage({ categoryId, page, limit: 8 }, controller.signal)
      .then(data => {
        if (controller.signal.aborted) return;
        if (page > data.totalPages) {
          const next = new URLSearchParams(search);
          writePage(next, data.totalPages);
          setSearchParams(next, { replace: true });
          return;
        }
        setResult({ attempt, categoryId, page, data, error: "" });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ attempt, categoryId, page, error: error instanceof Error ? error.message : "Không tải được sản phẩm." });
      });
    return () => controller.abort();
  }, [categoryId, attempt, page, search, setSearchParams]);

  const handleToggleFavorite = (productId: number) => {
    setFavorites(prev => prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]);
  };

  if (catalog.loading) return <div className="container"><ProductSkeleton /></div>;
  if (catalog.error) return <div className="container"><StatePanel kind="error" title="Không tải được danh mục" message={catalog.error} onRetry={catalog.retry}/></div>;
  if (!category) return <div className="container"><StatePanel title="Danh mục không tồn tại hoặc đã ngừng hoạt động"><BrowseLink /></StatePanel></div>;
  const loading = !result || result.categoryId !== category.id || result.attempt !== attempt || result.page !== page;

  return (
    <div className="container">
      <div className="category-breadcrumb">
        <Link to="/" className="back-link">← Quay lại trang chủ</Link>
      </div>
      <ProductList title={`Danh mục: ${category.name}`} items={loading ? [] : result.data?.items ?? []} total={loading ? undefined : result.data?.total}
        loading={loading} error={loading ? "" : result.error} onRetry={retry}
        emptyMessage={`Danh mục ${category.name} chưa có sản phẩm.`} emptyAction={<BrowseLink />}
        favorites={favorites} onToggleFavorite={handleToggleFavorite} />
      {!loading && result.data && <Pagination page={page} totalPages={result.data.totalPages} onChange={next => { const params = new URLSearchParams(searchParams); writePage(params, next); setSearchParams(params); }} />}
    </div>
  );
}
