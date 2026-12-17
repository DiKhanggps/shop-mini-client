
import { apiRequest } from "./api";

export type PaymentMethod = "cod" | "momo" | "momo_qr";
export type PaymentStatus = "cod_due" | "pending" | "paid" | "failed";

export type CustomerDetails = {
  customerName: string;
  phone: string;
  address: string;
};

export type OrderRequest = CustomerDetails & {
  checkoutKey: string;
  paymentMethod?: PaymentMethod;
  items: {
    productId: number;
    quantity: number;
    expectedUnitPrice: number;
  }[];
};

export type OrderReceipt = {
  id: number;
  userId?: number | null;
  customerName: string;
  phone: string;
  address: string;
  createdAt: string;
  total: number;
  status: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  qrClaimRef?: string | null;
  qrClaimedAt?: string | null;
  qrVerifiedRef?: string | null;
  qrReviewedAt?: string | null;
  items: {
    productId: number;
    quantity: number;
    unitPrice: number;
    name: string;
  }[];
};

// Kiểm tra thông tin khách hàng
export function validateCustomer(
  details: CustomerDetails
): CustomerDetails {
  const customerName = details.customerName.trim();
  const phone = details.phone.trim();
  const address = details.address.trim();

  if (customerName.length < 2 || customerName.length > 100) {
    throw new Error("Họ tên phải từ 2 đến 100 ký tự.");
  }

  if (!/^0\d{9}$/.test(phone)) {
    throw new Error(
      "Số điện thoại gồm 10 chữ số, bắt đầu bằng 0."
    );
  }

  if (address.length < 5 || address.length > 255) {
    throw new Error("Địa chỉ phải từ 5 đến 255 ký tự.");
  }

  return { customerName, phone, address };
}

// Tạo đơn hàng
export async function createOrder(
  request: OrderRequest
): Promise<OrderReceipt> {
  const order = await apiRequest<OrderReceipt>("/orders", {
    method: "POST",
    body: request,
  });

  if (
    !order ||
    !Number.isSafeInteger(order.id) ||
    order.id <= 0 ||
    !Number.isSafeInteger(order.total) ||
    order.total < 0 ||
    !Array.isArray(order.items) ||
    typeof order.status !== "string"
  ) {
    throw new Error(
      "Chưa xác nhận được kết quả đặt hàng. Vui lòng kiểm tra lại cùng yêu cầu."
    );
  }

  return order;
}

// Lưu đơn hàng gần đây.
// Chỉ phục vụ giao diện, không thay thế xác thực Backend.
const RECENT_ORDERS_KEY = "shop_confirmed_orders_v1";

function readOrderIds(): number[] {
  try {
    const value: unknown = JSON.parse(
      sessionStorage.getItem(RECENT_ORDERS_KEY) ?? "[]"
    );

    return Array.isArray(value)
      ? value.filter(
          (id): id is number =>
            Number.isSafeInteger(id) && id > 0
        )
      : [];
  } catch {
    return [];
  }
}

export function rememberOrderId(id: number) {
  try {
    sessionStorage.setItem(
      RECENT_ORDERS_KEY,
      JSON.stringify(
        [
          id,
          ...readOrderIds().filter((old) => old !== id),
        ].slice(0, 20)
      )
    );
  } catch {
    // Đơn hàng hiện tại vẫn có thể được lưu trong bộ nhớ.
  }
}

export function hasConfirmedOrder(id: number) {
  return readOrderIds().includes(id);
}

// Lấy chi tiết đơn hàng
export async function getOrderById(
  id: number,
  signal?: AbortSignal
): Promise<OrderReceipt> {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error("Mã đơn hàng không hợp lệ.");
  }

  const order = await apiRequest<OrderReceipt>(
    `/orders/${id}`,
    {
      signal,
      cache: "no-store",
    }
  );

  if (
    !order ||
    order.id !== id ||
    typeof order.customerName !== "string" ||
    typeof order.phone !== "string" ||
    typeof order.address !== "string" ||
    typeof order.createdAt !== "string" ||
    typeof order.status !== "string" ||
    !Number.isSafeInteger(order.total) ||
    order.total < 0 ||
    !Array.isArray(order.items) ||
    !order.items.length ||
    order.items.some(
      (item) =>
        !item ||
        !Number.isSafeInteger(item.productId) ||
        item.productId < 1 ||
        typeof item.name !== "string" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        !Number.isSafeInteger(item.unitPrice) ||
        item.unitPrice < 0
    ) ||
    order.items.reduce(
      (sum, item) =>
        sum + item.quantity * item.unitPrice,
      0
    ) !== order.total
  ) {
    throw new Error(
      "Thông tin đơn hàng trả về không hợp lệ."
    );
  }

  return order;
}

// Đơn hàng của khách hàng
export type OrderSummary = {
  id: number;
  total: number;
  status: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  qrClaimRef?: string | null;
  qrClaimedAt?: string | null;
  qrVerifiedRef?: string | null;
  qrReviewedAt?: string | null;
  createdAt: string;
};

export function getMyOrders(
  signal?: AbortSignal
): Promise<OrderSummary[]> {
  return apiRequest<OrderSummary[]>("/orders/my", {
    signal,
    cache: "no-store",
  });
}

// Quản trị đơn hàng
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "done"
  | "cancelled";

export type AdminOrder = OrderSummary &
  CustomerDetails & {
    userId: number | null;
  };

export function getAdminOrders(
  signal?: AbortSignal
): Promise<AdminOrder[]> {
  return apiRequest<AdminOrder[]>("/orders", {
    signal,
    cache: "no-store",
  });
}

export function updateOrderStatus(
  id: number,
  status: OrderStatus,
  expectedStatus: string
): Promise<OrderReceipt> {
  return apiRequest<OrderReceipt>(
    `/orders/${id}/status`,
    {
      method: "PATCH",
      body: {
        status,
        expectedStatus,
      },
    }
  );
}

// Hiển thị phương thức và trạng thái thanh toán
export function paymentLabel(order: {
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  qrClaimRef?: string | null;
}) {
  if (order.paymentMethod === "momo_qr") {
    return (
      "MoMo QR – " +
      (
        order.paymentStatus === "paid"
          ? "Đã xác minh thanh toán"
          : order.paymentStatus === "failed"
            ? "Đã hủy"
            : order.qrClaimRef
              ? "Chờ Admin đối soát"
              : "Chờ chuyển tiền"
      )
    );
  }

  if (order.paymentMethod !== "momo") {
    return "COD – thanh toán khi nhận hàng";
  }

  const labels = {
    paid: "Đã thanh toán",
    failed: "Thanh toán thất bại",
    pending: "Chờ thanh toán",
    cod_due: "Chưa thanh toán",
  };

  return (
    "MoMo Sandbox – " +
    labels[order.paymentStatus ?? "pending"]
  );
}

// Kiểm tra cấu hình thanh toán MoMo
export function getMomoConfig(signal?: AbortSignal) {
  return apiRequest<{
    enabled: boolean;
    qrEnabled: boolean;
  }>("/payments/momo/config", {
    signal,
  });
}

// MoMo Sandbox
export function startMomo(id: number) {
  return apiRequest<{
    payUrl?: string;
    paymentStatus: PaymentStatus;
  }>(`/payments/momo/${id}/start`, {
    method: "POST",
    timeout: 40000,
  });
}

export function syncMomo(id: number) {
  return apiRequest<{
    paymentStatus: PaymentStatus;
  }>(`/payments/momo/${id}/sync`, {
    method: "POST",
    timeout: 40000,
  });
}

// ==========================================
// MOMO QR CÁ NHÂN
// ==========================================

// Lấy ảnh QR thanh toán
export function getMomoQr(
  id: number,
  signal?: AbortSignal
) {
  return apiRequest<{
    image: string | null;
  }>(`/payments/momo/${id}/qr`, {
    signal,
    cache: "no-store",
  });
}

// Khách hàng gửi mã giao dịch MoMo
export function reportMomoQr(
  id: number,
  reference: string
) {
  return apiRequest<{
    paymentStatus: PaymentStatus;
  }>(`/payments/momo/${id}/qr/report`, {
    method: "POST",
    body: {
      reference,
    },
  });
}

// Admin đối soát và xác nhận thanh toán MoMo
export function reviewMomoQr(
  id: number,
  action: "confirm" | "cancel",
  reference: string,
  amount: number
) {
  return apiRequest<{
    paymentStatus: PaymentStatus;
  }>(`/payments/momo/${id}/qr/review`, {
    method: "POST",
    body: {
      action,
      reference,
      amount,
      acknowledged: true,
    },
  });
}
