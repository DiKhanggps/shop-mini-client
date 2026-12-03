import { Link, Outlet } from "react-router";
import Header from "./Header";
import Footer from "./Footer";
import { useCart } from "../hooks/useCart";

export default function Layout() {
  const { toastMessage, clearToast } = useCart();

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />

      {toastMessage && (
        <div className="toast-notification" role="status" aria-live="polite">
          <span className="toast-icon" aria-hidden="true">
            ✓
          </span>
          <span className="toast-text">{toastMessage}</span>
          <Link
            to="/cart"
            className="toast-action"
            onClick={clearToast}
            style={{ textDecoration: "none" }}
          >
            Xem giỏ
          </Link>
          <button
            type="button"
            className="toast-close"
            onClick={clearToast}
            aria-label="Đóng thông báo"
          >
            ✕
          </button>
        </div>
      )}
    </>
  );
}