import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router";
import type { Product } from "../data/products";
import { useCart } from "../hooks/useCart";

import { recordRecentlyViewed } from "../utils/recentlyViewed";

type Props = {
  product: Product;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: number) => void;
};

function BagIcon({ added }: { added: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {added ? <path d="m5 12 4 4L19 6" /> : <><path d="M5 7h14l2 14H3L5 7Z" /><path d="M9 7V5a3 3 0 0 1 6 0v2" /></>}
    </svg>
  );
}

function QuickView({ product, isFavorite, onToggleFavorite, onClose, onAdd, added, atLimit, busy }: Props & {
  onClose: () => void;
  onAdd: () => void;
  added: boolean;
  atLimit: boolean;
  busy: boolean;
}) {
  const { toastKind, toastMessage } = useCart();
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const outOfStock = product.stock <= 0;

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    const overflow = document.body.style.overflow;
    element.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      element.close();
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      className="quick-view-dialog"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div className="quick-view-content">
        <button type="button" className="quick-view-close" aria-label="Đóng xem nhanh" onClick={onClose}>×</button>
        <div className="quick-view-image"><img src={product.image} alt={product.name} /></div>
        <div className="quick-view-info">
          <span className="product-category">{product.category}</span>
          <h2 id={titleId}>{product.name}</h2>
          <p className="quick-view-price">{product.price.toLocaleString("vi-VN")} đ</p>
          {product.description && <p className="quick-view-description">{product.description}</p>}
          <p className="quick-view-stock">{outOfStock ? "Tạm hết hàng" : "Còn hàng"}</p>
          <button type="button" className={`btn product-add-btn quick-view-add${added ? " is-added" : ""}`} disabled={outOfStock || atLimit || added || busy} onClick={onAdd}>
            {!outOfStock && <BagIcon added={added} />}
            <span aria-live="polite">{outOfStock ? "Hết hàng" : added ? "Đã thêm" : busy ? "Đang kiểm tra..." : atLimit ? "Đã đạt giới hạn" : "Thêm vào giỏ"}</span>
          </button>
          {toastKind === "warning" && toastMessage && <p role="alert" className="quick-view-stock">{toastMessage}</p>}
          {onToggleFavorite && <button type="button" className="btn-outline quick-view-fav" aria-pressed={isFavorite} onClick={() => onToggleFavorite(product.id)}><span key={String(isFavorite)} className={isFavorite ? "heart-pop" : ""} aria-hidden="true">{isFavorite ? "♥" : "♡"}</span>{isFavorite ? "Bỏ yêu thích" : "Yêu thích"}</button>}
          <Link className="quick-view-detail" to={`/products/${product.id}`} onClick={onClose}>Xem chi tiết sản phẩm →</Link>
        </div>
      </div>
    </dialog>
  );
}

export default function ProductCard({ product, isFavorite = false, onToggleFavorite }: Props) {
  const { add, items, busy } = useCart();
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const quickViewTrigger = useRef<HTMLButtonElement>(null);
  const cartItem = items.find((item) => item.id === product.id);
  const currentStock = product.stock;
  const outOfStock = currentStock <= 0;
  const atLimit = (cartItem?.qty ?? 0) >= Math.min(currentStock, 99);

  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);

  const handleAdd = async () => {
    if (outOfStock || atLimit || added || busy || timer.current !== null) return;
    if (!await add(product)) return;
    setAdded(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setAdded(false);
    }, 1200);
  };

  const closeQuickView = () => {
    setQuickViewOpen(false);
    // Restore keyboard focus after the modal leaves the top layer.
    requestAnimationFrame(() => quickViewTrigger.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="product-card">
      <div className="product-thumb-wrap" data-product-id={product.id}>
        <Link to={`/products/${product.id}`}>
          <img className="product-primary-image" src={product.image} alt={product.name} loading="lazy" />
        </Link>
        {outOfStock && <span className="badge-out">Hết hàng</span>}
        {onToggleFavorite && (
          <button
            type="button"
            className={`fav-btn ${isFavorite ? "active" : ""}`}
            onClick={() => onToggleFavorite(product.id)}
            aria-label={`${isFavorite ? "Bỏ yêu thích" : "Yêu thích"} ${product.name}`}
            aria-pressed={isFavorite}
          >
            <span key={String(isFavorite)} className={isFavorite ? "heart-pop" : ""} aria-hidden="true">{isFavorite ? "♥" : "♡"}</span>
          </button>
        )}
        <button ref={quickViewTrigger} type="button" className="quick-view-trigger" aria-haspopup="dialog" aria-label={`Xem nhanh ${product.name}`} onClick={() => { recordRecentlyViewed(product.id); setQuickViewOpen(true); }}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
          Xem nhanh
        </button>
      </div>
      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <Link to={`/products/${product.id}`} className="product-title-link" title={product.name}>
          <h3>{product.name}</h3>
        </Link>
        <p className="product-price">{product.price.toLocaleString("vi-VN")} đ</p>
        <button type="button" className={`btn product-add-btn${added ? " is-added" : ""}`} disabled={outOfStock || atLimit || added || busy} onClick={handleAdd}>
          {!outOfStock && <BagIcon added={added} />}
          <span aria-live="polite">{outOfStock ? "Hết hàng" : added ? "Đã thêm" : busy ? "Đang kiểm tra..." : atLimit ? "Đã đạt giới hạn" : "Thêm vào giỏ"}</span>
        </button>
      </div>
      {quickViewOpen && <QuickView product={product} isFavorite={isFavorite} onToggleFavorite={onToggleFavorite} onClose={closeQuickView} onAdd={handleAdd} added={added} atLimit={atLimit} busy={busy} />}
    </div>
  );
}
