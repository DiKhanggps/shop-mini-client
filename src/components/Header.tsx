import { useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useCart } from "../hooks/useCart";
import { MEGA_NAV_ITEMS } from "../data/navigation";
import type { NavMenuItem } from "../data/navigation";

export default function Header() {
  const { count } = useCart();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  const keyword = searchParams.get("q") || "";
  const activeMenu = MEGA_NAV_ITEMS.find((item) => item.id === activeMenuId);

  const handleSearchChange = (value: string) => {
    if (location.pathname !== "/") {
      navigate(value ? `/?q=${encodeURIComponent(value)}` : "/");
      return;
    }

    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set("q", value);
    } else {
      next.delete("q");
    }
    setSearchParams(next, { replace: true });
  };

  const handleSelectFilter = (params: {
    category?: string;
    keyword?: string;
    tag?: string;
  }) => {
    setActiveMenuId(null);
    const next = new URLSearchParams();
    if (params.category) next.set("category", params.category);
    if (params.keyword) next.set("q", params.keyword);
    if (params.tag) next.set("tag", params.tag);

    const queryString = next.toString();
    navigate(queryString ? `/?${queryString}#featured` : "/#featured");

    setTimeout(() => {
      document.getElementById("featured")?.scrollIntoView({ behavior: "smooth" });
    }, 80);
  };

  const handleTopItemClick = (item: NavMenuItem) => {
    handleSelectFilter({
      category: item.targetCategory,
      tag: item.tag,
    });
  };

  return (
    <header
      className="header"
      onMouseLeave={() => setActiveMenuId(null)}
    >
      <div className="header-inner">
        <Link
          to="/"
          className="logo"
          onClick={() => setActiveMenuId(null)}
        >
          TheMuziHouse
        </Link>

        <nav className="mega-nav" aria-label="Danh mục chính">
          {MEGA_NAV_ITEMS.map((item) => {
            const hasSubmenu = Boolean(item.columns && item.columns.length > 0);
            const isOpen = activeMenuId === item.id;

            return (
              <div
                key={item.id}
                className={`mega-nav-item ${isOpen ? "open" : ""}`}
                onMouseEnter={() => setActiveMenuId(hasSubmenu ? item.id : null)}
              >
                <button
                  type="button"
                  className="mega-nav-trigger"
                  onClick={() => handleTopItemClick(item)}
                  aria-expanded={hasSubmenu ? isOpen : undefined}
                >
                  <span>{item.label}</span>
                  {hasSubmenu && (
                    <svg
                      className={`chevron-icon ${isOpen ? "rotated" : ""}`}
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  )}
                </button>
              </div>
            );
          })}
        </nav>

        <div className="header-search">
          <span className="search-icon" aria-hidden="true">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="text"
            value={keyword}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Bạn đang muốn tìm kiếm gì?"
            aria-label="Tìm kiếm sản phẩm"
          />
          {keyword && (
            <button
              type="button"
              className="clear-search"
              onClick={() => handleSearchChange("")}
              aria-label="Xóa từ khóa"
            >
              ✕
            </button>
          )}
        </div>

        <Link
          to="/cart"
          className="cart-btn"
          onClick={() => setActiveMenuId(null)}
        >
          <span>Giỏ hàng</span>
          <span className="cart-badge">{count}</span>
        </Link>
      </div>

      {activeMenu && activeMenu.columns && (
        <div className="mega-dropdown">
          <div className="mega-dropdown-inner">
            <div className="mega-columns-grid">
              {activeMenu.columns.map((group) => (
                <div key={group.title} className="mega-group">
                  <button
                    type="button"
                    className="mega-group-title"
                    onClick={() =>
                      handleSelectFilter({
                        category: group.targetCategory || activeMenu.targetCategory,
                      })
                    }
                  >
                    {group.title}
                  </button>
                  {group.items.length > 0 && (
                    <ul className="mega-group-list">
                      {group.items.map((sub) => (
                        <li key={sub.label}>
                          <button
                            type="button"
                            className="mega-sub-link"
                            onClick={() =>
                              handleSelectFilter({
                                category: sub.targetCategory,
                                keyword: sub.keyword,
                              })
                            }
                          >
                            {sub.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>

            {activeMenu.highlights && (
              <div className="mega-highlights">
                {activeMenu.highlights.map((hl) => (
                  <button
                    key={hl.label}
                    type="button"
                    className="mega-highlight-link"
                    onClick={() =>
                      handleSelectFilter({
                        category: hl.targetCategory,
                        tag: hl.tag,
                      })
                    }
                  >
                    {hl.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}