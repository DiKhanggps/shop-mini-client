import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import ProductCard from "../components/ProductCard";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";
import { getProductById, getProducts } from "../services/productService";

const formatPrice = (price: number) => price.toLocaleString("vi-VN") + " đ";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { add } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    const productId = Number(id);
    if (Number.isNaN(productId)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setNotFound(false);
    setQty(1);

    Promise.all([getProductById(productId), getProducts()])
      .then(([found, allProducts]) => {
        if (!found) {
          setNotFound(true);
          return;
        }
        setProduct(found);

        const related = allProducts
          .filter((item) => item.category === found.category && item.id !== found.id)
          .slice(0, 3);
        setRelatedProducts(related);
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="container status">Đang tải chi tiết sản phẩm...</p>;

  if (notFound || !product) {
    return (
      <div className="container status">
        <h2>Không tìm thấy sản phẩm</h2>
        <Link to="/" className="back-link">
          ← Quay lại trang chủ
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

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
        <img src={product.image} alt={product.name} />

        <div className="detail-info">
          <Link
            to={`/category/${encodeURIComponent(product.category)}`}
            className="detail-category-link"
          >
            Danh mục: {product.category}
          </Link>

          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-desc">
            {product.description ||
              "Sản phẩm thiết kế tối giản theo phong cách Nhật Bản, bền bỉ và tiện dụng cho không gian sống hằng ngày."}
          </p>
          <p className="detail-stock">
            Tình trạng:{" "}
            <strong>{outOfStock ? "Hết hàng" : `Còn ${product.stock} sản phẩm`}</strong>
          </p>

          <div className="detail-actions">
            <input
              type="number"
              min={1}
              max={Math.max(1, product.stock)}
              value={qty}
              disabled={outOfStock}
              onChange={(e) => {
                const val = Math.max(1, Math.min(product.stock, Number(e.target.value) || 1));
                setQty(val);
              }}
            />
            <button
              type="button"
              className="btn-outline"
              disabled={outOfStock}
              onClick={() => add(product, qty)}
            >
              {outOfStock ? "Hết hàng" : "+ Thêm vào giỏ"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={outOfStock}
              onClick={() => {
                add(product, qty);
                navigate("/cart");
              }}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="related-section" aria-label="Sản phẩm tương tự">
          <div className="related-head">
            <h2 className="section-title">Sản phẩm tương tự</h2>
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