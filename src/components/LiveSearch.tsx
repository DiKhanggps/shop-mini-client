import VisualSearch from "./VisualSearch";
import { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import type { Product } from "../data/products";
import { getProductPage } from "../services/productService";
import { formatPrice } from "../utils/format";

const SEARCH_DELAY = 300;
const MAX_SUGGESTIONS = 5;
const MIN_QUERY_LENGTH = 2;
type SearchResult = { keyword: string; attempt: number; items: Product[]; total: number; error: string };

export default function LiveSearch({ initialQuery }: { initialQuery: string }) {
  const navigate = useNavigate();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const listId = useId();
  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<SearchResult | null>(null);
  const keyword = query.trim();
  const expanded = open && keyword.length >= MIN_QUERY_LENGTH;
  const current = result?.keyword === keyword && result.attempt === attempt ? result : null;
  const loading = expanded && current === null;
  const items = current?.items ?? [];
  const activeIndex = active >= 0 && active < items.length ? active : -1;

  useEffect(() => {
    if (!expanded) return;
    const controller = new AbortController();
    // Send one server-side search after the user stops typing.
    const timer = window.setTimeout(async () => {
      try {
        const matches = await getProductPage({ keyword, page: 1, limit: MAX_SUGGESTIONS }, controller.signal);
        if (!controller.signal.aborted) {
          setResult({ keyword, attempt, items: matches.items, total: matches.total, error: "" });
          setActive(-1);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResult({ keyword, attempt, items: [], total: 0, error: error instanceof Error ? error.message : "Không tải được gợi ý sản phẩm." });
          setActive(-1);
        }
      }
    }, SEARCH_DELAY);
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [expanded, keyword, attempt]);

  useEffect(() => {
    if (!expanded) return;
    const outside = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        setOpen(false);
        setActive(-1);
      }
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [expanded]);

  useEffect(() => {
    if (!expanded || activeIndex < 0) return;
    const container = panel.current;
    const option = document.getElementById(`${listId}-${activeIndex}`);
    if (!container || !option || !container.contains(option)) return;
    // Scroll only the suggestion panel, never the document or sticky header.
    const bounds = container.getBoundingClientRect();
    const item = option.getBoundingClientRect();
    const top = bounds.top + container.clientTop;
    const bottom = top + container.clientHeight;
    if (item.top < top) container.scrollTop += item.top - top;
    else if (item.bottom > bottom) container.scrollTop += item.bottom - bottom;
  }, [activeIndex, expanded, listId]);

  function close() { setOpen(false); setActive(-1); }
  function reveal() {
    if (!open) {
      // Reopen with fresh API data, not a stale price from a previous visit.
      setResult(null);
      setActive(-1);
      setOpen(true);
    }
  }
  function releaseFocus() {
    // Restore the normal anchor offset before intentional route navigation.
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && root.current?.contains(focused)) focused.blur();
  }
  function searchAll() {
    close();
    releaseFocus();
    navigate(keyword ? `/?q=${encodeURIComponent(keyword)}#featured` : "/#featured");
  }
  function selectProduct(product: Product) {
    close();
    releaseFocus();
    navigate(`/products/${product.id}`);
  }
  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && open) {
      event.preventDefault(); close();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      if (keyword.length < MIN_QUERY_LENGTH) return;
      event.preventDefault();
      if (!expanded) { reveal(); return; }
      if (items.length) {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        setActive(previous => previous < 0 ? (direction > 0 ? 0 : items.length - 1) : (previous + direction + items.length) % items.length);
      }
    } else if (event.key === "Enter" && expanded && activeIndex >= 0) {
      event.preventDefault(); selectProduct(items[activeIndex]);
    }
  }

  return <div className="live-search" ref={root} onBlur={event => {
    if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close();
  }}>
    <form className="header-search" role="search" onSubmit={event => { event.preventDefault(); searchAll(); }}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
      <input ref={input} type="search" role="combobox" autoComplete="off" placeholder="Bạn đang tìm kiếm gì?" aria-label="Tìm kiếm sản phẩm" aria-autocomplete="list" aria-expanded={expanded} aria-controls={expanded ? listId : undefined} aria-activedescendant={expanded && activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined} value={query}
        onFocus={reveal} onClick={reveal} onKeyDown={handleKey}
        onChange={event => { const next = event.target.value; setQuery(next); if (next.trim() !== keyword || !open) setResult(null); setActive(-1); setOpen(true); }} />
      <VisualSearch />
      <button type="submit" aria-label="Tìm sản phẩm">Tìm</button>
    </form>
    {expanded && <div className="live-search-panel" ref={panel}>
      <div className="live-search-heading"><strong>Gợi ý sản phẩm</strong><span>{current && !current.error ? `${current.total} kết quả` : ""}</span></div>
      {loading && <div className="live-search-state" role="status">Đang tìm sản phẩm…</div>}
      {current?.error && <div className="live-search-state" role="status"><p>{current.error}</p><button type="button" className="live-search-retry" onClick={() => { setAttempt(value => value + 1); setActive(-1); input.current?.focus({ preventScroll: true }); }}>Thử lại</button></div>}
      {current && !current.error && !items.length && <p className="live-search-state" role="status">Không tìm thấy sản phẩm phù hợp.</p>}
      <ul id={listId} className="live-search-list" role="listbox" aria-label="Sản phẩm gợi ý" aria-busy={loading}>
        {items.map((product, index) => <li key={product.id} id={`${listId}-${index}`} role="option" aria-selected={activeIndex === index} className={`live-search-option${activeIndex === index ? " is-active" : ""}`} onMouseDown={event => event.preventDefault()} onClick={() => selectProduct(product)}>
          <div className="live-search-thumb">{product.image && <img src={product.image} alt="" width="52" height="52" />}</div>
          <div className="live-search-info"><span className="live-search-category">{product.category}</span><span className="live-search-name">{product.name}</span><strong className="live-search-price">{formatPrice(product.price)}</strong></div>
          <svg className="live-search-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
        </li>)}
      </ul>
      <button type="button" className="live-search-all" onClick={searchAll}>Xem tất cả kết quả <span aria-hidden="true">→</span></button>
    </div>}
  </div>;
}
