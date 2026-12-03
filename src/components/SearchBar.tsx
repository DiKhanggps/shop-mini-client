import type { SortOrder } from "../utils/product";

type Props = {
  category: string;
  sort: SortOrder | "";
  inStockOnly: boolean;
  showFavoritesOnly: boolean;
  favoriteCount: number;
  categories: string[];
  onCategoryChange: (value: string) => void;
  onSortChange: (value: SortOrder | "") => void;
  onInStockChange: (checked: boolean) => void;
  onToggleFavoritesOnly: () => void;
};

export default function SearchBar({
  category,
  sort,
  inStockOnly,
  showFavoritesOnly,
  favoriteCount,
  categories,
  onCategoryChange,
  onSortChange,
  onInStockChange,
  onToggleFavoritesOnly,
}: Props) {
  return (
    <div className="filter-toolbar">
      <div className="category-pills" role="tablist" aria-label="Danh mục sản phẩm">
        <button
          type="button"
          className={`pill-btn ${!showFavoritesOnly && category === "" ? "active" : ""}`}
          onClick={() => {
            if (showFavoritesOnly) onToggleFavoritesOnly();
            onCategoryChange("");
          }}
        >
          Tất cả
        </button>

        <button
          type="button"
          className={`pill-btn pill-fav ${showFavoritesOnly ? "active" : ""}`}
          onClick={onToggleFavoritesOnly}
        >
          ♥ Yêu thích ({favoriteCount})
        </button>

        {categories.map((c) => (
          <button
            key={c}
            type="button"
            className={`pill-btn ${!showFavoritesOnly && category === c ? "active" : ""}`}
            onClick={() => {
              if (showFavoritesOnly) onToggleFavoritesOnly();
              onCategoryChange(c);
            }}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="filter-actions">
        <label className="stock-checkbox">
          <input
            type="checkbox"
            checked={inStockOnly}
            onChange={(e) => onInStockChange(e.target.checked)}
          />
          <span>Chỉ hiện sản phẩm còn hàng</span>
        </label>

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
    </div>
  );
}