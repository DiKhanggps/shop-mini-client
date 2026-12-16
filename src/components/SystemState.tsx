import type { ReactNode } from "react";
import { Link } from "react-router";

export function StatePanel({ kind = "empty", title, message, onRetry, children }: {
  kind?: "error" | "empty";
  title: string;
  message?: string;
  onRetry?: () => void;
  children?: ReactNode;
}) {
  return <div className={`system-state system-state--${kind}`}>
    <div className="system-state-icon" aria-hidden="true">
      {kind === "error" ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 3v1"/></svg> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10"/></svg>}
    </div>
    <div role={kind === "error" ? "alert" : "status"}>
      <h2>{title}</h2>{message && <p>{message}</p>}
    </div>
    <div className="system-state-actions">
      {onRetry && <button type="button" className="system-retry" onClick={onRetry}>↻ Thử lại</button>}
      {children}
    </div>
  </div>;
}

export function BrowseLink() {
  return <Link className="system-browse" to="/#featured">Xem tất cả sản phẩm</Link>;
}

export function ProductSkeleton({ count = 4 }: { count?: number }) {
  return <div className="system-loading" role="status" aria-label="Đang tải sản phẩm">
    <span className="system-sr-only">Đang tải sản phẩm...</span>
    <div className="product-grid" aria-hidden="true">
      {Array.from({length: count}, (_, index) => <div className="system-product-skeleton" key={index}>
        <div className="system-skeleton system-skeleton-image"/>
        <div className="system-skeleton system-skeleton-line short"/>
        <div className="system-skeleton system-skeleton-line"/>
        <div className="system-skeleton system-skeleton-line price"/>
        <div className="system-skeleton system-skeleton-button"/>
      </div>)}
    </div>
  </div>;
}

export function CategorySkeleton() {
  return <div role="status" aria-label="Đang tải danh mục">
    <span className="system-sr-only">Đang tải danh mục...</span>
    <div className="discovery-grid" aria-hidden="true">
      {Array.from({length: 6}, (_, index) => <div className="system-category-skeleton" key={index}><div className="system-skeleton system-skeleton-image"/><div className="system-skeleton system-skeleton-line short"/></div>)}
    </div>
  </div>;
}

export function DetailSkeleton() {
  return <div className="detail system-detail-skeleton" role="status" aria-label="Đang tải chi tiết sản phẩm">
    <span className="system-sr-only">Đang tải chi tiết sản phẩm...</span>
    <div className="system-skeleton system-skeleton-image" aria-hidden="true"/>
    <div className="system-detail-lines" aria-hidden="true">
      <div className="system-skeleton system-skeleton-line short"/>
      <div className="system-skeleton system-skeleton-line heading"/>
      <div className="system-skeleton system-skeleton-line price"/>
      <div className="system-skeleton system-skeleton-line"/>
      <div className="system-skeleton system-skeleton-line"/>
      <div className="system-skeleton system-skeleton-button"/>
    </div>
  </div>;
}
