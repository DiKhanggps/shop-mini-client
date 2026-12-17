import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { StatePanel, BrowseLink } from "../components/SystemState";
import { getMyOrders, paymentLabel } from "../services/orderService";
import type { OrderSummary } from "../services/orderService";
import { getErrorMessage } from "../services/api";
import { formatPrice } from "../utils/format";
import "../styles/my-orders.css";

import { labels, stages, orderStatusLabel } from "../utils/orderStatus";

export default function MyOrdersPage({ embedded = false }: { embedded?: boolean }) {
  const { user } = useAuth();
  return user ? <OrdersList key={user.id} embedded={embedded} /> : null;
}

function OrdersList({embedded}: {embedded:boolean}) {
  const [result, setResult] = useState<{ orders: OrderSummary[]; error: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState("all");
  useEffect(() => {
    const controller = new AbortController();
    getMyOrders(controller.signal).then(orders => {
      if (controller.signal.aborted) return;
      if (!Array.isArray(orders)) throw new Error("Dữ liệu danh sách đơn hàng không hợp lệ.");
      setResult({ orders, error: "" });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ orders: [], error: getErrorMessage(error) });
    });
    return () => controller.abort();
  }, [attempt]);
  function refresh() { setResult(null); setAttempt(n => n + 1); }
  const orders = result?.orders ?? [];
  const visible = filter === "all" ? orders : orders.filter(order => order.status === filter);
  return <div className={embedded ? "my-orders ac-embedded-orders" : "container my-orders"}>
    {!embedded && <nav className="my-orders-breadcrumb"><Link to="/">Trang chủ</Link><span aria-hidden="true">/</span><span aria-current="page">Đơn hàng của tôi</span></nav>}
    <header className="my-orders-heading"><div><h1>Đơn hàng của tôi</h1><p>Xem lại những món đồ bạn đã chọn và tình trạng đơn hàng.</p></div><button type="button" className="my-orders-refresh" disabled={!result} onClick={refresh}>↻ Cập nhật</button></header>
    {!result ? <p className="my-orders-loading" role="status">Đang tải đơn hàng…</p> : result.error ? <StatePanel kind="error" title="Chưa tải được đơn hàng" message={result.error} onRetry={refresh} /> : orders.length === 0 ? <StatePanel title="Bạn chưa có đơn hàng nào" message="Khám phá các sản phẩm và bắt đầu mua sắm."><BrowseLink /></StatePanel> : <>
      <div className="my-orders-toolbar"><span>{orders.length} đơn hàng</span><label>Trạng thái <select value={filter} onChange={event => setFilter(event.target.value)}><option value="all">Tất cả</option>{Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
      {visible.length === 0 ? <StatePanel title="Không có đơn hàng phù hợp" message="Hãy chọn trạng thái khác."><button className="my-orders-refresh" onClick={() => setFilter("all")} type="button">Xem tất cả</button></StatePanel> : <ul className="my-orders-list">{visible.map(order => {
        const date = new Date(order.createdAt);
        return <li key={order.id} className="my-orders-row"><div><small>Mã đơn hàng</small><Link to={`/orders/${order.id}`} className="my-orders-id">#{order.id}</Link></div><div><small>Ngày đặt</small><span>{Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN")}</span></div><div><small>Trạng thái</small><span className={`my-order-status my-order-status--${stages.includes(order.status) || order.status === "cancelled" ? order.status : "unknown"}`}>{orderStatusLabel(order.status)}</span>{(order.paymentMethod==="momo"||order.paymentMethod==="momo_qr")&&<small>{paymentLabel(order)}</small>}</div><div><small>Tổng tiền</small><strong className="my-orders-total">{formatPrice(order.total)}</strong></div><Link className="my-orders-detail" to={`/orders/${order.id}`} aria-label={`Xem chi tiết đơn hàng ${order.id}`}>Xem chi tiết →</Link></li>;
      })}</ul>}
    </>}
    <Link to="/#featured" className="my-orders-return">← Tiếp tục mua sắm</Link>
  </div>;
}
