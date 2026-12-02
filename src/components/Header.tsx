type Props = {
  cartCount: number;
  onCartClick: () => void;
  keyword: string;
  onKeywordChange: (value: string) => void;
};

export default function Header({ cartCount, onCartClick, keyword, onKeywordChange }: Props) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <a href="#" className="logo">
          TheMuziHouse
        </a>

        <div className="header-search">
          <span className="search-icon" aria-hidden="true">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            placeholder="Bạn đang muốn tìm kiếm gì?"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
          />
          {keyword && (
            <button
              type="button"
              className="clear-search"
              onClick={() => onKeywordChange("")}
              aria-label="Xóa tìm kiếm"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          )}
        </div>

        <nav className="nav-links">
          <a href="#featured">Sản phẩm</a>
          <a href="#footer">Giới thiệu</a>
        </nav>

        <button type="button" className="cart-btn" onClick={onCartClick}>
          <span className="cart-btn-label">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>Giỏ hàng</span>
          </span>
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}