import type { Product } from "../data/products";

export type SortOrder = "asc" | "desc";

export type ProductFilter = {
  category?: string;
  keyword?: string;
  maxPrice?: number;
  sort?: SortOrder;
  inStockOnly?: boolean;
};

export function normalizeText(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function getCategories(items: Product[]): string[] {
  return Array.from(new Set(items.map((p) => p.category)));
}

export function filterProducts(items: Product[], filter: ProductFilter): Product[] {
  let result = [...items];

  if (filter.inStockOnly) {
    result = result.filter((p) => p.stock > 0);
  }

  if (filter.category) {
    result = result.filter((p) => p.category === filter.category);
  }

  if (filter.keyword && filter.keyword.trim() !== "") {
    const cleanKeyword = normalizeText(filter.keyword);
    result = result.filter((p) => normalizeText(p.name).includes(cleanKeyword));
  }

  if (filter.maxPrice !== undefined) {
    result = result.filter((p) => p.price <= filter.maxPrice!);
  }

  if (filter.sort === "asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (filter.sort === "desc") {
    result.sort((a, b) => b.price - a.price);
  }

  return result;
}

export function searchByPriceRange(items: Product[], min: number, max: number): Product[] {
  return items.filter((p) => p.price >= min && p.price <= max);
}

export function groupByCategory(items: Product[]): Record<string, Product[]> {
  return items.reduce<Record<string, Product[]>>((acc, item) => {
    if (!acc[item.category]) {
      acc[item.category] = [];
    }
    acc[item.category].push(item);
    return acc;
  }, {});
}