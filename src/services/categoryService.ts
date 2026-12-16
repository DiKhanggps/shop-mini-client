import { apiRequest, ApiError } from "./api";

export type Category = { id: number; name: string };
export type CategoryState = {
  categories: Category[];
  loading: boolean;
  error: string;
  retry: () => void;
};

// This array only controls display order; all categories come from the API.
const preferredOrder = ["Nội thất", "Gia dụng", "Phòng ngủ", "Phòng tắm", "Điện tử", "Thực phẩm"];

export async function getCategories(signal?: AbortSignal): Promise<Category[]> {
  const data = await apiRequest<unknown>("/categories", { signal });
  if (!Array.isArray(data) || data.some(item => !item ||
    !Number.isSafeInteger(item.id) || item.id <= 0 ||
    typeof item.name !== "string" || !item.name.trim())) {
    throw new ApiError("Dữ liệu danh mục không hợp lệ.", 200);
  }
  const categories: Category[] = data;
  if (new Set(categories.map(item => item.id)).size !== categories.length ||
      new Set(categories.map(item => item.name)).size !== categories.length) {
    throw new ApiError("Dữ liệu danh mục bị trùng lặp.", 200);
  }
  const rank = (name: string) => {
    const index = preferredOrder.indexOf(name);
    return index < 0 ? preferredOrder.length : index;
  };
  return [...categories].sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name, "vi"));
}
