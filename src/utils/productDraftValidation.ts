export type Draft = { name: string; price: string; stock: string; categoryId: string; image: string; description: string; gallery: string };
export const MAX_UNSIGNED_INT = 4294967295;

function integerError(value: string, label: string): string | undefined {
  const text = value.trim();
  if (!text) return `Vui lòng nhập ${label.toLowerCase()}.`;
  if (/^-/.test(text)) return `${label} không được âm.`;
  if (!/^\d+$/.test(text)) return `${label} phải là số nguyên không âm (chỉ nhập chữ số).`;
  const number = Number(text);
  if (!Number.isSafeInteger(number) || number > MAX_UNSIGNED_INT) return `${label} vượt giới hạn 4.294.967.295.`;
}

export function getGalleryImages(draft: Draft): string[] {
  return [...new Set(draft.gallery.split(/\r?\n/).map(s => s.trim()).filter(Boolean))].filter(s => s !== draft.image.trim());
}

export function validateProductDraft(draft: Draft, categoryIds: number[]): Partial<Record<keyof Draft, string>> {
  const errors: Partial<Record<keyof Draft, string>> = {};
  const name = draft.name.trim();
  if (!name) errors.name = "Vui lòng nhập tên sản phẩm.";
  else if (name.length < 2) errors.name = "Tên sản phẩm tối thiểu 2 ký tự.";
  else if (name.length > 200) errors.name = "Tên sản phẩm tối đa 200 ký tự.";
  const price = integerError(draft.price, "Giá bán");
  const stock = integerError(draft.stock, "Tồn kho");
  if (price) errors.price = price;
  if (stock) errors.stock = stock;
  if (!/^\d+$/.test(draft.categoryId) || !categoryIds.includes(Number(draft.categoryId))) errors.categoryId = "Vui lòng chọn danh mục hợp lệ.";
  if (draft.image.trim().length > 500) errors.image = "Đường dẫn ảnh tối đa 500 ký tự.";
  if (draft.description.trim().length > 2000) errors.description = "Mô tả tối đa 2.000 ký tự.";
  const images = getGalleryImages(draft);
  if (images.length > 49) errors.gallery = "Tối đa 49 ảnh bổ sung.";
  else if (images.some(s => s.length > 500)) errors.gallery = "Mỗi đường dẫn ảnh tối đa 500 ký tự.";
  return errors;
}
