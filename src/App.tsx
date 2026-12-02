import { useState } from "react";
import Header from "./components/Header";
import Banner from "./components/Banner";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import CartPanel from "./components/CartPanel";
import Footer from "./components/Footer";
import Partners from "./components/Partners";
import { products } from "./data/products";
import type { Product } from "./data/products";
import { filterProducts, getCategories } from "./utils/product";
import type { SortOrder } from "./utils/product";
import { addToCart, countItems, removeFromCart, updateQuantity } from "./utils/cart";
import type { CartItem } from "./utils/cart";

import "./App.css";

function App() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [keyword, setKeyword] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortOrder | "">("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [showCart, setShowCart] = useState(false);

  const visibleProducts = filterProducts(products, {
    keyword,
    category: category || undefined,
    sort: sort || undefined,
    inStockOnly,
  });

  const handleAdd = (product: Product) => {
    setCart((prev) => addToCart(prev, product));
    setShowCart(true);
  };

  const handleChangeQuantity = (productId: number, quantity: number) => {
    setCart((prev) => updateQuantity(prev, productId, quantity));
  };

  const handleRemove = (productId: number) => {
    setCart((prev) => removeFromCart(prev, productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const handleToggleFavorite = (productId: number) => {
    setFavorites((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  return (
    <>
      <Header
        cartCount={countItems(cart)}
        onCartClick={() => setShowCart(!showCart)}
        keyword={keyword}
        onKeywordChange={setKeyword}
      />
      <main className="container">
        <Banner />

        <section className="usp-strip" aria-label="Cam kết dịch vụ">
          <div className="usp-item">
            <span className="usp-dot" />
            <div>
              <strong>Thiết kế không nhãn hiệu</strong>
              <p>Tối giản công năng, bền bỉ theo năm tháng</p>
            </div>
          </div>
          <div className="usp-item">
            <span className="usp-dot" />
            <div>
              <strong>Miễn phí vận chuyển</strong>
              <p>Cho đơn hàng nội thành từ 500.000đ</p>
            </div>
          </div>
          <div className="usp-item">
            <span className="usp-dot" />
            <div>
              <strong>Đổi trả linh hoạt 30 ngày</strong>
              <p>Hỗ trợ kiểm tra hàng trước khi thanh toán</p>
            </div>
          </div>
        </section>

        <SearchBar
          category={category}
          sort={sort}
          inStockOnly={inStockOnly}
          categories={getCategories(products)}
          onCategoryChange={setCategory}
          onSortChange={setSort}
          onInStockChange={setInStockOnly}
        />

        <div id="featured">
          <ProductList
            title="Bộ sưu tập sản phẩm"
            items={visibleProducts}
            onAdd={handleAdd}
            favorites={favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        </div>

        <Partners />
      </main>

      {showCart && (
        <>
          <div className="cart-backdrop" onClick={() => setShowCart(false)} />
          <CartPanel
            items={cart}
            onChangeQuantity={handleChangeQuantity}
            onRemove={handleRemove}
            onClear={handleClearCart}
            onClose={() => setShowCart(false)}
          />
        </>
      )}

      <div id="footer">
        <Footer />
      </div>
    </>
  );
}

export default App;