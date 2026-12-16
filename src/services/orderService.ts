import { apiRequest } from "./api";

export type CustomerDetails = { customerName: string; phone: string; address: string };
export type OrderRequest = CustomerDetails & {
  checkoutKey: string;
  items: { productId: number; quantity: number; expectedUnitPrice: number }[];
};
export type OrderReceipt = {
  id: number;
  customerName: string;
  phone: string;
  address: string;
  createdAt: string;
  total: number;
  status: string;
  items: { productId: number; quantity: number; unitPrice: number; name: string }[];
};

export function validateCustomer(details: CustomerDetails): CustomerDetails {
  const customerName = details.customerName.trim();
  const phone = details.phone.trim();
  const address = details.address.trim();
  if (customerName.length < 2 || customerName.length > 100) throw new Error("Họ tên phải từ 2 đến 100 ký tự.");
  if (!/^0\d{9}$/.test(phone)) throw new Error("Số điện thoại gồm 10 chữ số, bắt đầu bằng 0.");
  if (address.length < 5 || address.length > 255) throw new Error("Địa chỉ phải từ 5 đến 255 ký tự.");
  return { customerName, phone, address };
}

export async function createOrder(request: OrderRequest): Promise<OrderReceipt> {
  const order = await apiRequest<OrderReceipt>("/orders", { method: "POST", body: request });
  if (!order || !Number.isSafeInteger(order.id) || order.id <= 0 ||
      !Number.isSafeInteger(order.total) || order.total < 0 || !Array.isArray(order.items) ||
      typeof order.status !== "string") {
    throw new Error("Chưa xác nhận được kết quả đặt hàng. Vui lòng kiểm tra lại cùng yêu cầu.");
  }
  return order;
}

// UI convenience only: this is NOT authorization. The legacy Lab API is local-only.
const RECENT_ORDERS_KEY = "shop_confirmed_orders_v1";
function readOrderIds(): number[] {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(RECENT_ORDERS_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id): id is number => Number.isSafeInteger(id) && id > 0) : [];
  } catch { return []; }
}
export function rememberOrderId(id: number) {
  try { sessionStorage.setItem(RECENT_ORDERS_KEY, JSON.stringify([id, ...readOrderIds().filter(old => old !== id)].slice(0, 20))); } catch { /* Current receipt is still available in memory. */ }
}
export function hasConfirmedOrder(id: number) { return readOrderIds().includes(id); }

export async function getOrderById(id: number, signal?: AbortSignal): Promise<OrderReceipt> {
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("Mã đơn hàng không hợp lệ.");
  const order = await apiRequest<OrderReceipt>(`/orders/${id}`, { signal, cache: "no-store" });
  if (!order || order.id !== id || typeof order.customerName !== "string" || typeof order.phone !== "string" ||
      typeof order.address !== "string" || typeof order.createdAt !== "string" || typeof order.status !== "string" ||
      !Number.isSafeInteger(order.total) || order.total < 0 || !Array.isArray(order.items) || !order.items.length ||
      order.items.some(item => !item || !Number.isSafeInteger(item.productId) || item.productId < 1 ||
        typeof item.name !== "string" || !Number.isSafeInteger(item.quantity) || item.quantity < 1 ||
        !Number.isSafeInteger(item.unitPrice) || item.unitPrice < 0) ||
      order.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0) !== order.total) {
    throw new Error("Thông tin đơn hàng trả về không hợp lệ.");
  }
  return order;
}
