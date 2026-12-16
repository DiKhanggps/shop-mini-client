// URL is the source of truth for shareable catalog filters.
export function positiveInt(value: string | null): number | undefined {
  if (value === null || !/^\d+$/.test(value)) return undefined;
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function readPage(params: URLSearchParams): number {
  const page = positiveInt(params.get("page"));
  // Keep the server's LIMIT/OFFSET within safe integer arithmetic (8 items/page).
  return page && page <= Math.floor(Number.MAX_SAFE_INTEGER / 8) ? page : 1;
}

export function writePage(params: URLSearchParams, page: number): void {
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
}
