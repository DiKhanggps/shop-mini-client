import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useCart } from "../hooks/useCart";
import { StatePanel, BrowseLink } from "../components/SystemState";
import { getOrderById, hasConfirmedOrder } from "../services/orderService";
import type { OrderReceipt } from "../services/orderService";
import { formatPrice } from "../utils/format";
import "../styles/checkout-flow.css";

const statusLabels: Record<string, string> = { pending: "Chờ xác nhận", confirmed: "Đã xác nhận", shipping: "Đang giao", done: "Hoàn tất", delivered: "Hoàn tất", cancelled: "Đã hủy" };
export default function OrderSuccessPage() {
  const { id } = useParams();
  const orderId = Number(id);
  const { receipt, count } = useCart();
  const allowed = /^\d+$/.test(id ?? "") && Number.isSafeInteger(orderId) && orderId > 0 && (receipt?.id === orderId || hasConfirmedOrder(orderId));
  const [result, setResult] = useState<{id: number; order?: OrderReceipt; error?: string} | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    getOrderById(orderId, controller.signal).then(order => {
      if (!controller.signal.aborted) setResult({ id: orderId, order });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ id: orderId, error: error instanceof Error ? error.message : "Không tải được đơn hàng." });
    });
    return () => controller.abort();
  }, [orderId, allowed, attempt]);
  if (!allowed) return <div className="container order-flow"><StatePanel kind="error" title="Không thể mở đơn hàng" message="Trang xác nhận dành cho đơn đã đặt trong phiên trình duyệt này."><BrowseLink/><Link to="/cart" className="back-link">Về giỏ hàng</Link></StatePanel></div>;
  const current = result?.id === orderId ? result : null;
  if (current?.error) return <div className="container order-flow"><StatePanel kind="error" title="Chưa tải được chi tiết đơn hàng" message={`${current.error} Không đặt lại đơn chỉ vì trang xác nhận chưa tải được.`} onRetry={() => { setResult(null); setAttempt(n => n + 1); }}><Link className="back-link" to="/cart">Về giỏ hàng</Link></StatePanel></div>;
  if (!current?.order) return <div className="container order-flow"><p role="status">Đang tải xác nhận đơn hàng #{orderId}…</p></div>;
  const order = current.order;
  const date = new Date(order.createdAt);
  return <div className="container order-flow">
    <nav className="flow-steps" aria-label="Tiến trình mua hàng"><Link to="/cart">01 Giỏ hàng</Link><span aria-hidden="true">/</span><span>02 Thanh toán</span><span aria-hidden="true">/</span><span aria-current="step">03 Xác nhận</span></nav>
    <header className="flow-receipt-header"><span className="flow-confirm-icon" aria-hidden="true">{order.status === "cancelled" ? "–" : "✓"}</span><p className="flow-eyebrow">THEMUZIHOUSE / ORDER #{order.id}</p><h1>{order.status === "cancelled" ? "Đơn hàng đã hủy" : "Đặt hàng thành công"}</h1><p>{order.status === "cancelled" ? "Đơn hàng này không còn được xử lý." : "Cảm ơn bạn đã lựa chọn TheMuziHouse. Đơn hàng của bạn đã được ghi nhận."}</p></header>
    <div className="flow-grid">
      <section className="flow-panel"><h2>Thông tin đơn hàng</h2><dl className="flow-details"><dt>Mã đơn hàng</dt><dd>#{order.id}</dd><dt>Trạng thái</dt><dd>{statusLabels[order.status] ?? order.status}</dd><dt>Ngày đặt</dt><dd>{Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN")}</dd><dt>Người nhận</dt><dd>{order.customerName}</dd><dt>Số điện thoại</dt><dd>{order.phone}</dd><dt>Địa chỉ giao hàng</dt><dd>{order.address}</dd><dt>Thanh toán</dt><dd>COD – thanh toán khi nhận hàng</dd></dl></section>
      <section className="flow-panel flow-summary"><h2>Chi tiết sản phẩm</h2><ul className="flow-items">{order.items.map(item => <li key={item.productId}><div><Link to={`/products/${item.productId}`}>{item.name}</Link><small>{formatPrice(item.unitPrice)} × {item.quantity}</small></div><strong>{formatPrice(item.unitPrice * item.quantity)}</strong></li>)}</ul><div className="flow-total"><span>Tổng đơn hàng</span><strong>{formatPrice(order.total)}</strong></div></section>
    </div>
    <div className="flow-receipt-actions"><Link to="/#featured" className="flow-primary">Tiếp tục mua sắm →</Link>{count > 0 && <Link className="back-link" to="/cart">Xem giỏ hàng còn lại ({count})</Link>}</div>
  </div>;
}
