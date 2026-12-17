import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { changePrice, formatPrice, makePriceRange, nearestPriceEnd, parsePriceInput, priceAtPoint, pricePercent, priceQuery } from "../utils/priceRange";
import type { PriceEnd, PriceRange } from "../utils/priceRange";
import "../styles/price-range.css";

type Props = { min: number; max: number; lower?: number; upper?: number; onApply: (lo?: number, hi?: number) => void };
const labels = ["Giá thấp nhất", "Giá cao nhất"] as const;
const same = (a: PriceRange, b: PriceRange) => a[0] === b[0] && a[1] === b[1];
const formatted = (range: PriceRange): [string, string] => [formatPrice(range[0]), formatPrice(range[1])];

export default function PriceRangeFilter({ min, max, lower, upper, onApply }: Props) {
  const [range, setRange] = useState(() => makePriceRange(min, max, lower, upper));
  const [draft, setDraft] = useState(() => formatted(range));
  const [error, setError] = useState("");
  const [focused, setFocused] = useState<PriceEnd | null>(null);
  const [dragging, setDragging] = useState<PriceEnd | null>(null);
  const current = useRef(range);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const applyRef = useRef(onApply);
  const drag = useRef<{ id: number; end: PriceEnd } | null>(null);
  const lastEnd = useRef<PriceEnd>(1);
  const lowInput = useRef<HTMLInputElement>(null);
  const highInput = useRef<HTMLInputElement>(null);
  const helpId = useId();
  const errorId = useId();
  useLayoutEffect(() => { applyRef.current = onApply; }, [onApply]);

  function cancelTimer() {
    if (timer.current !== null) clearTimeout(timer.current);
    timer.current = null;
  }
  useEffect(() => () => {
    if (timer.current !== null) clearTimeout(timer.current);
  }, []);
  useLayoutEffect(() => {
    const next = makePriceRange(min, max, lower, upper);
    if (!same(current.current, next)) {
      if (timer.current !== null) clearTimeout(timer.current);
      timer.current = null;
      drag.current = null;
      setDragging(null);
      current.current = next;
      setRange(next);
      setDraft(formatted(next));
      setError("");
    }
  }, [min, max, lower, upper]);

  function local(next: PriceRange, text = formatted(next)) {
    current.current = next;
    setRange(next);
    setDraft(text);
    setError("");
  }
  function schedule(next: PriceRange) {
    cancelTimer();
    timer.current = setTimeout(() => {
      timer.current = null;
      const [lo, hi] = priceQuery(next, min, max);
      applyRef.current(lo, hi);
    }, 250);
  }
  function edit(end: PriceEnd, text: string) {
    cancelTimer();
    setDraft(prev => end === 0 ? [text, prev[1]] : [prev[0], text]);
    const n = parsePriceInput(text);
    if (n === undefined || n < min || n > max || (end === 0 ? n > current.current[1] : n < current.current[0])) {
      setError("Nhập giá trong giới hạn và không vượt qua đầu còn lại.");
      return;
    }
    const next = changePrice(current.current, end, n, min, max);
    const texts = formatted(next);
    texts[end] = text;
    local(next, texts);
    schedule(next);
  }
  function finishText() {
    // Invalid/incomplete text never enters the URL; restore the last valid range.
    setDraft(formatted(current.current));
    setError("");
    schedule(current.current);
  }
  function setEnd(end: PriceEnd, value: number, commit: boolean) {
    const next = changePrice(current.current, end, value, min, max);
    lastEnd.current = end;
    local(next);
    if (commit) schedule(next);
  }
  function point(e: PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return priceAtPoint(e.clientX, rect.left, rect.width, min, max);
  }
  function pointerDown(e: PointerEvent<HTMLDivElement>) {
    if (min === max || drag.current || e.button !== 0) return;
    e.preventDefault();
    const value = point(e);
    const end = nearestPriceEnd(current.current, value, lastEnd.current);
    (end === 0 ? lowInput : highInput).current?.focus({ preventScroll: true });
    cancelTimer();
    drag.current = { id: e.pointerId, end };
    setDragging(end);
    e.currentTarget.setPointerCapture(e.pointerId);
    setEnd(end, value, false);
  }
  function pointerMove(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === e.pointerId) setEnd(drag.current.end, point(e), false);
  }
  function pointerEnd(e: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== e.pointerId) return;
    if (e.type === "pointerup") setEnd(drag.current.end, point(e), false);
    drag.current = null;
    setDragging(null);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
    schedule(current.current);
  }
  const low = pricePercent(range[0], min, max);
  const high = pricePercent(range[1], min, max);
  const outside = (lower !== undefined && lower > max) || (upper !== undefined && upper < min);
  return <div className="muzi-price">
    <div className="muzi-price-fields">
      {([0, 1] as const).map(end => <label key={end}>
        <span>{end === 0 ? "Từ" : "Đến"}</span>
        <div className="muzi-price-input"><input type="text" inputMode="numeric" aria-label={labels[end] + " (VND)"}
          aria-invalid={!!error && focused === end} aria-describedby={error ? errorId : helpId}
          value={draft[end]} maxLength={22} disabled={min === max}
          onFocus={e => {setFocused(end); e.currentTarget.select();}}
          onChange={e => edit(end, e.target.value)}
          onBlur={() => {setFocused(null); finishText();}}
          onKeyDown={e => {if (e.key === "Enter") { e.preventDefault(); e.currentTarget.blur(); }}}/><span aria-hidden="true">đ</span></div>
      </label>)}
    </div>
    {min !== max && <div className="muzi-price-slider">
      {([0,1] as const).map(end => <input key={end} ref={end === 0 ? lowInput : highInput}
        className="muzi-price-native" type="range" min={end === 0 ? min : range[0]} max={end === 0 ? range[1] : max}
        step={1} value={range[end]} aria-label={labels[end] + " – thanh trượt"} aria-valuetext={formatPrice(range[end]) + " đồng"}
        aria-describedby={helpId} onFocus={() => {setFocused(end); lastEnd.current = end;}} onBlur={() => setFocused(null)}
        onChange={e => setEnd(end, Number(e.target.value), true)}
        onKeyDown={e => {
          const direction = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
          if (direction) {e.preventDefault(); setEnd(end, current.current[end] + direction * Math.max(1, Math.round((max-min)/100)), true);}
        }}/>)}
      <div className="muzi-price-track" aria-hidden="true" onPointerDown={pointerDown} onPointerMove={pointerMove}
        onPointerUp={pointerEnd} onPointerCancel={pointerEnd} onLostPointerCapture={pointerEnd}>
        <span className="muzi-price-rail"/><span className="muzi-price-fill" style={{left: low+"%", width: (high-low)+"%"}}/>
        {([0,1] as const).map(end => <span key={end} className={"muzi-price-thumb"+(focused===end?" is-focused":"")+(dragging===end?" is-dragging":"")}
          style={{left: (end===0?low:high)+"%", zIndex: focused===end?2:1}}/>)}
      </div>
    </div>}
    <div className="muzi-price-limits" id={helpId}><span>{formatPrice(min)} đ</span><span>{formatPrice(max)} đ</span></div>
    {error && <p className="muzi-price-error" id={errorId} role="alert">{error}</p>}
    {outside && <p className="muzi-price-error">Khoảng giá trong liên kết nằm ngoài danh mục hiện tại.</p>}
    {(lower !== undefined || upper !== undefined) && <button className="muzi-price-reset" type="button" onClick={() => {cancelTimer(); local([min,max]); applyRef.current(undefined,undefined);}}>Đặt lại giá</button>}
  </div>;
}
