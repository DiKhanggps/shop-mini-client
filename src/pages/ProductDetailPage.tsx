import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ProductGallery from "../components/ProductGallery";
import ProductCard from "../components/ProductCard";
import { BrowseLink, DetailSkeleton, StatePanel } from "../components/SystemState";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { getProductById, getProducts } from "../services/productService";

import { recordRecentlyViewed } from "../utils/recentlyViewed";

const formatPrice = (price: number) => price.toLocaleString("vi-VN") + " đ";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add, items, busy } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const retry = () => { setLoading(true); setError(""); setAttempt(value => value + 1); };

  useEffect(() => {
    const controller = new AbortController();
    const productId = Number(id);
    setLoading(true);
    setNotFound(false);
    setError("");
    setProduct(null);
    setRelatedProducts([]);
    setQty(1);

    if (!Number.isSafeInteger(productId) || productId <= 0) {
      setNotFound(true);
      setLoading(false);
      return () => controller.abort();
    }

    getProductById(productId, controller.signal)
      .then(async (found) => {
        if (controller.signal.aborted) return;
        if (!found) {
          setNotFound(true);
          return;
        }
        recordRecentlyViewed(found.id);
        setProduct(found);
        setLoading(false);
        // Related products are optional; failure must not hide a valid detail.
        try {
          const categoryId = found.categoryId;
          if (typeof categoryId !== "number" || !Number.isSafeInteger(categoryId) || categoryId <= 0) return;
          const result = await getProducts({ categoryId, limit: 4 }, controller.signal);
          if (controller.signal.aborted) return;
          const related = result.items.filter(item => item.id !== found.id);
          // The first page may include the currently viewed item. Fetch one more
          // bounded page only when needed, never the complete product catalog.
          if (related.length < 4 && result.totalPages > 1) {
            try {
              const next = await getProducts({ categoryId, limit: 4, page: 2 }, controller.signal);
              for (const item of next.items) {
                if (item.id !== found.id && !related.some(other => other.id === item.id)) related.push(item);
                if (related.length === 4) break;
              }
            } catch {
              // Preserve the first page if the optional top-up request fails.
            }
          }
          if (!controller.signal.aborted) setRelatedProducts(related.slice(0, 4));
        } catch {
          // The detail stays available even if the optional catalog request fails.
        }
      })
      .catch((err: Error) => { if (!controller.signal.aborted) setError(err.message); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [id, attempt]);

  if (loading || (product && product.id !== Number(id))) return <div className="container"><DetailSkeleton /></div>;
  if (error) return <div className="container"><StatePanel kind="error" title="Không tải được chi tiết sản phẩm" message={error} onRetry={retry}/></div>;
  if (notFound || !product) return <div className="container"><StatePanel title="Không tìm thấy sản phẩm" message="Sản phẩm có thể đã ngừng bán hoặc đường dẫn không còn hợp lệ."><BrowseLink /></StatePanel></div>;

  const cartItem = items.find(item => item.id === product.id);
  const stock = product.stock;
  const price = product.price;
  const remaining = Math.max(0, stock - (cartItem?.qty ?? 0));
  const outOfStock = stock <= 0;
  const selectedQty = Math.min(qty, Math.max(1, remaining));
  const cannotAdd = busy || remaining === 0;

  return (
    <div className="container">
      <div className="category-breadcrumb">
        <Link to="/" className="back-link">
          ← Trang chủ
        </Link>
        <span> / </span>
        <Link
          to={`/category/${encodeURIComponent(product.category)}`}
          className="back-link"
        >
          {product.category}
        </Link>
      </div>

      <div className="detail">
        <ProductGallery key={product.id} images={product.images?.length ? product.images : [product.image]} name={product.name} />

        <div className="detail-info">
          <Link
            to={`/category/${encodeURIComponent(product.category)}`}
            className="detail-category-link"
          >
            Danh mục: {product.category}
          </Link>

          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(price)}</p>
          <p className="detail-desc">
            {product.description ||
              "Sản phẩm thiết kế tối giản theo phong cách Nhật Bản, bền bỉ và tiện dụng cho không gian sống hằng ngày."}
          </p>
          <p className="detail-stock">
            Tình trạng:{" "}
            <strong>{outOfStock ? "Hết hàng" : "Còn hàng"}</strong>
          </p>

          <div className="detail-actions">
            <input
              type="number"
              aria-label="Số lượng sản phẩm"
              min={1}
              max={Math.max(1, remaining)}
              value={selectedQty}
              disabled={cannotAdd}
              onChange={(e) => {
                const val = Math.max(1, Math.min(remaining, Math.trunc(Number(e.target.value)) || 1));
                setQty(val);
              }}
            />
            <button
              type="button"
              className="btn-outline"
              disabled={cannotAdd}
              onClick={() => void add(product, selectedQty)}
            >
              {outOfStock ? "Hết hàng" : remaining === 0 ? "Đã đạt giới hạn" : busy ? "Đang kiểm tra..." : "+ Thêm vào giỏ"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={cannotAdd}
              onClick={async () => {
                if (await add(product, selectedQty)) navigate("/cart");
              }}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="related-section" aria-label="Sản phẩm cùng danh mục">
          <div className="related-head">
            <h2 className="section-title">Sản phẩm cùng danh mục</h2>
            <Link
              to={`/category/${encodeURIComponent(product.category)}`}
              className="back-link"
            >
              Xem tất cả trong {product.category} →
            </Link>
          </div>
          <div className="related-grid">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}