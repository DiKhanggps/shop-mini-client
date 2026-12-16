import "../styles/catalog-pagination.css";

type Props = { page: number; totalPages: number; onChange: (page: number) => void };
export default function Pagination({ page, totalPages, onChange }: Props) {
  if (totalPages <= 1) return null;
  return <nav className="catalog-pagination" aria-label="Phân trang sản phẩm">
    <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)}>← Trước</button>
    <span aria-live="polite">Trang {page}/{totalPages}</span>
    <button type="button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>Sau →</button>
  </nav>;
}
