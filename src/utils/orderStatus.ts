export const labels: Record<string, string> = { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao hàng", done: "Hoàn thành", cancelled: "Đã hủy" };
export function orderStatusLabel(status: string) { return Object.hasOwn(labels, status) ? labels[status] : "Chưa xác định"; }
export const stages = ["pending", "confirmed", "shipping", "done"];
