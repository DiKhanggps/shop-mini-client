import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import ProductList from "../components/ProductList";
import type { Product } from "../data/products";
import { getProducts } from "../services/productService";
import { filterProducts } from "../utils/product";

export default function CategoryPage() {
  const { name } = useParams();
  const categoryName = name ? decodeURIComponent(name) : "";

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    getProducts()
      .then((data) => setProducts(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const handleToggleFavorite = (productId: number) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  if (loading) return <p className="container status">Đang tải danh mục...</p>;
  if (error) return <p className="container status error">{error}</p>;

  const items = filterProducts(products, { category: categoryName });

  return (
    <div className="container">
      <div className="category-breadcrumb">
        <Link to="/" className="back-link">
          ← Quay lại trang chủ
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="status">
          <h2>Không có sản phẩm nào trong danh mục "{categoryName}"</h2>
          <Link to="/" className="btn-outline" style={{ textDecoration: "none" }}>
            Xem tất cả sản phẩm
          </Link>
        </div>
      ) : (
        <ProductList
          title={`Danh mục: ${categoryName}`}
          items={items}
          favorites={favorites}
          onToggleFavorite={handleToggleFavorite}
        />
      )}
    </div>
  );
}