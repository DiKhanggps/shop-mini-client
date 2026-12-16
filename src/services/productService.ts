import type { Product } from "../data/products";
import { apiRequest, ApiError } from "./api";

export type ProductPage = {
  items: Product[];
  total: number;
  page: number;
  totalPages: number;
};

export type ProductQuery = {
  keyword?: string;
  categoryId?: number;
  sort?: "newest" | "price_asc" | "price_desc" | "bestseller";
  page?: number;
  limit?: number;
  inStockOnly?: boolean;
  tag?: "christmas" | "new" | "bestseller";
  ids?: number[];
};

export async function getProductPage(query: ProductQuery = {}, signal?: AbortSignal): Promise<ProductPage> {
  if (query.ids?.length === 0) return { items: [], total: 0, page: query.page ?? 1, totalPages: 1 };
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== "") params.set(key, Array.isArray(value) ? value.join(",") : String(value));
  }
  const result = await apiRequest<ProductPage>(`/products?${params}`, { signal });
  if (!result || !Array.isArray(result.items) || result.page !== (query.page ?? 1) ||
      !Number.isSafeInteger(result.total) || result.total < 0 ||
      !Number.isSafeInteger(result.totalPages) || result.totalPages < 1) {
    throw new ApiError("Dữ liệu phân trang không hợp lệ.", 200);
  }
  return result;
}

// Lab 7 query API: one page only, with filtering performed by the server.
export function getProducts(query: ProductQuery = {}, signal?: AbortSignal): Promise<ProductPage> {
  return getProductPage(query, signal);
}

// Full catalog is reserved for editorial scenes, category counts and recommendations.
// Fetch all pages for the existing editorial widgets, never for catalog search.
// The server excludes archived products and returns actual database IDs.
export async function getAllProducts(signal?: AbortSignal, categoryId?: number): Promise<Product[]> {
  if (categoryId !== undefined && (!Number.isSafeInteger(categoryId) || categoryId <= 0)) {
    throw new ApiError("ID danh mục không hợp lệ.", 400);
  }
  const categoryQuery = categoryId === undefined ? "" : `&categoryId=${categoryId}`;
  const products = new Map<number, Product>();
  let page = 1;
  let totalPages = 1;
  do {
    const result = await apiRequest<ProductPage>(`/products?page=${page}&limit=50&sort=newest${categoryQuery}`, { signal });
    if (!result || !Array.isArray(result.items) || result.page !== page ||
        !Number.isSafeInteger(result.totalPages) || result.totalPages < 1) {
      throw new ApiError("Dữ liệu danh sách sản phẩm không hợp lệ.", 200);
    }
    for (const product of result.items) products.set(product.id, product);
    totalPages = result.totalPages;
    page += 1;
  } while (page <= totalPages);
  // Preserve the existing storefront's catalog order (seed insertion order).
  return [...products.values()].sort((a, b) => a.id - b.id);
}

export async function getProductById(id: number, signal?: AbortSignal): Promise<Product | undefined> {
  if (!Number.isSafeInteger(id) || id <= 0) return undefined;
  try {
    return await apiRequest<Product>(`/products/${id}`, { signal, cache: "no-store" });
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return undefined;
    throw error;
  }
}
