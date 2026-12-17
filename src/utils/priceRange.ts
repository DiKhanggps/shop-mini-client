export type PriceRange = [number, number];
export type PriceEnd = 0 | 1;
export const formatPrice = (n: number) => n.toLocaleString("vi-VN");
export function parsePriceInput(text: string): number | undefined {
  const value = text.trim();
  if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(value)) return undefined;
  const n = Number(value.replace(/\./g, ""));
  return Number.isSafeInteger(n) && n >= 0 ? n : undefined;
}
export function clampPrice(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(n)));
}
export function makePriceRange(min: number, max: number, lower?: number, upper?: number): PriceRange {
  const lo = clampPrice(lower ?? min, min, max), hi = clampPrice(upper ?? max, min, max);
  return [Math.min(lo, hi), Math.max(lo, hi)];
}
export function changePrice(range: PriceRange, end: PriceEnd, value: number, min: number, max: number): PriceRange {
  return end === 0 ? [clampPrice(value, min, range[1]), range[1]] : [range[0], clampPrice(value, range[0], max)];
}
export function pricePercent(value: number, min: number, max: number) {
  return max === min ? 0 : 100 * (clampPrice(value, min, max) - min) / (max - min);
}
export function priceAtPoint(x: number, left: number, width: number, min: number, max: number) {
  if (width <= 0) return min;
  return clampPrice(min + (x - left) / width * (max - min), min, max);
}
export function nearestPriceEnd(range: PriceRange, value: number, last: PriceEnd): PriceEnd {
  if (range[0] === range[1]) return value < range[0] ? 0 : value > range[1] ? 1 : last;
  const low = Math.abs(value - range[0]), high = Math.abs(value - range[1]);
  return low === high ? last : low < high ? 0 : 1;
}
export function priceQuery(range: PriceRange, min: number, max: number): [number | undefined, number | undefined] {
  return [range[0] === min ? undefined : range[0], range[1] === max ? undefined : range[1]];
}
