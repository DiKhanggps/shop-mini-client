import type { SortOrder } from "../utils/product";

type Props = {
  category: string;
  sort: SortOrder | "";
  categories: string[];
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
};

export default function SearchBar({
  category,
  sort,
  categories,
  onCategoryChange,
  onSortChange,
}: Props) {
  return (
    <div className="filter-toolbar">
      <div className="category-pills" role="tablist" aria-label="Danh mục sản phẩm">
        <button
          type="button"
          className={`pill-btn ${category === "" ? "active" : ""}`}
          onClick={() => onCategoryChange("")}
        >
          Tất cả
        </button>
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`pill-btn ${category === c ? "active" : ""}`}
            onClick={() => onCategoryChange(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="sort-box">
        <label htmlFor="sort-select">Sắp xếp:</label>
        <select
          id="sort-select"
          value={sort}
          onChange={(e) => onSortChange(e.target.value as SortOrder | "")}
        >
          <option value="">Mặc định</option>
          <option value="asc">Giá: Thấp đến Cao</option>
          <option value="desc">Giá: Cao đến Thấp</option>
        </select>
      </div>
    </div>
  );
}