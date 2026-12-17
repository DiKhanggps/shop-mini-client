import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { useCart } from "../hooks/useCart";
import { StatePanel } from "../components/SystemState";
import { getOrderById, paymentLabel, startMomo, syncMomo } from "../services/orderService";
import type { OrderReceipt } from "../services/orderService";
import { formatPrice } from "../utils/format";
import "../styles/checkout-flow.css";
import "../styles/my-orders.css";
import "../styles/checkout-v4.css";

import { orderStatusLabel } from "../utils/orderStatus";
import OrderProgress from "../components/OrderProgress";
import MomoQrPanel from "../components/MomoQrPanel";
export default function OrderSuccessPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const orderId = Number(id);
  const valid = /^\d+$/.test(id ?? "") && Number.isSafeInteger(orderId) && orderId > 0;
  if (!user || !valid) return <div className="container order-flow"><StatePanel kind="error" title="Không thể mở đơn hàng" message="Mã đơn hàng không hợp lệ hoặc bạn chưa đăng nhập."><Link to="/my-orders" className="back-link">Về đơn hàng của tôi</Link></StatePanel></div>;
  return <OrderDetails key={`${user.id}:${orderId}`} orderId={orderId} />;
}

function OrderDetails({ orderId }: { orderId: number }) {
  const { count } = useCart();
  const { user } = useAuth();
  const location = useLocation();
  const justPlaced = location.state?.justPlaced === true;
  const [result, setResult] = useState<{id: number; order?: OrderReceipt; error?: string} | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [paymentBusy,setPaymentBusy]=useState(false);
  const [paymentError,setPaymentError]=useState("");
  const paymentLock=useRef(false);
  const alive=useRef(true);
  useEffect(()=>{alive.current=true;return()=>{alive.current=false;};},[]);
  async function pay(action:"start"|"sync"){
    if(paymentLock.current)return;
    paymentLock.current=true;setPaymentBusy(true);setPaymentError("");
    try {
      if(action==="start"){
        const response=await startMomo(orderId);
        if(!alive.current)return;
        if(response.payUrl && response.paymentStatus==="pending"){
          const url=new URL(response.payUrl);
          if(url.origin!=="https://test-payment.momo.vn" || url.username || url.password)throw new Error("Đường dẫn thanh toán không hợp lệ.");
          window.location.assign(url.href);return;
        }
      } else await syncMomo(orderId);
      if(alive.current){setResult(null);setAttempt(n=>n+1);}
    } catch(error){if(alive.current)setPaymentError(error instanceof Error?error.message:"Không thể xử lý thanh toán.");}
    finally{paymentLock.current=false;if(alive.current)setPaymentBusy(false);}
  }
  useEffect(() => {
    const controller = new AbortController();
    getOrderById(orderId, controller.signal).then(order => {
      if (!controller.signal.aborted) setResult({ id: orderId, order });
    }).catch(error => {
      if (!controller.signal.aborted) setResult({ id: orderId, error: error instanceof Error ? error.message : "Không tải được đơn hàng." });
    });
    return () => controller.abort();
  }, [orderId, attempt]);
  const current = result?.id === orderId ? result : null;
  if (current?.error) return <div className="container order-flow"><StatePanel kind="error" title="Chưa tải được chi tiết đơn hàng" message={`${current.error} Không đặt lại đơn chỉ vì trang xác nhận chưa tải được.`} onRetry={() => { setResult(null); setAttempt(n => n + 1); }}><Link className="back-link" to="/my-orders">Về đơn hàng của tôi</Link></StatePanel></div>;
  if (!current?.order) return <div className="container order-flow"><p role="status">Đang tải xác nhận đơn hàng #{orderId}…</p></div>;
  const order = current.order;
  const date = new Date(order.createdAt);
  const awaitingPayment=(order.paymentMethod==="momo"||order.paymentMethod==="momo_qr") && order.paymentStatus==="pending";
  const paid=(order.paymentMethod==="momo"||order.paymentMethod==="momo_qr") && order.paymentStatus==="paid";
  return <div className="container order-flow">
    {justPlaced ? <nav className="flow-steps" aria-label="Tiến trình mua hàng"><Link to="/cart">01 Giỏ hàng</Link><span aria-hidden="true">/</span><span>02 Thanh toán</span><span aria-hidden="true">/</span><span aria-current="step">03 Xác nhận</span></nav> : <nav className="flow-steps"><Link to="/my-orders">← Đơn hàng của tôi</Link><span aria-current="page">Chi tiết #{order.id}</span></nav>}
    <header className="flow-receipt-header"><span className="flow-confirm-icon" aria-hidden="true">{order.status === "cancelled" ? "–" : (justPlaced || paid) ? "✓" : "#"}</span><p className="flow-eyebrow">THEMUZIHOUSE / ORDER #{order.id}</p><h1>{order.status === "cancelled" ? "Đơn hàng đã hủy" : awaitingPayment ? "Đơn hàng chờ thanh toán" : paid ? "Đã thanh toán MoMo" : justPlaced ? "Đặt hàng thành công" : "Chi tiết đơn hàng"}</h1><p>{order.status === "cancelled" ? "Đơn hàng này không còn được xử lý." : justPlaced ? "Cảm ơn bạn đã lựa chọn TheMuziHouse. Đơn hàng của bạn đã được ghi nhận." : "Thông tin đơn hàng và trạng thái hiện tại."}</p></header>
    {order.paymentMethod==="momo" && <section className="tmh-momo-panel" aria-label="Thanh toán MoMo"><h2>{paymentLabel(order)}</h2>{awaitingPayment ? <><p>Đơn #{order.id} đã được tạo và giữ hàng. Hãy mở MoMo Test để thanh toán hoặc kiểm tra giao dịch hiện có. Không đặt lại đơn khi chưa biết kết quả.</p><div className="tmh-momo-actions"><button type="button" className="flow-primary" disabled={paymentBusy} onClick={()=>void pay("start")}>Mở MoMo Sandbox</button><button type="button" className="my-orders-refresh" disabled={paymentBusy} onClick={()=>void pay("sync")}>{paymentBusy?"Đang xử lý…":"Kiểm tra thanh toán"}</button></div></> : <p>{paid?"Backend đã xác nhận giao dịch thành công.":"Giao dịch không thành công. Đơn đã được hủy và tồn kho được hoàn lại."}</p>}{paymentError && <p className="flow-error" role="alert">{paymentError}</p>}</section>}
    {order.paymentMethod==="momo_qr" && <MomoQrPanel key={`${order.id}:${order.qrClaimRef??""}:${order.paymentStatus}`} order={order} isOwner={user?.id===order.userId} refresh={()=>{setResult(null);setAttempt(n=>n+1);}}/>}
    <OrderProgress status={order.status} />
    <div className="flow-grid">
      <section className="flow-panel"><h2>Thông tin đơn hàng</h2><dl className="flow-details"><dt>Mã đơn hàng</dt><dd>#{order.id}</dd><dt>Trạng thái</dt><dd>{orderStatusLabel(order.status)}</dd><dt>Ngày đặt</dt><dd>{Number.isNaN(date.getTime()) ? "—" : date.toLocaleString("vi-VN")}</dd><dt>Người nhận</dt><dd>{order.customerName}</dd><dt>Số điện thoại</dt><dd>{order.phone}</dd><dt>Địa chỉ giao hàng</dt><dd>{order.address}</dd><dt>Thanh toán</dt><dd>{paymentLabel(order)}</dd></dl></section>
      <section className="flow-panel flow-summary"><h2>Chi tiết sản phẩm</h2><ul className="flow-items">{order.items.map(item => <li key={item.productId}><div><Link to={`/products/${item.productId}`}>{item.name}</Link><small>{formatPrice(item.unitPrice)} × {item.quantity}</small></div><strong>{formatPrice(item.unitPrice * item.quantity)}</strong></li>)}</ul><div className="flow-total"><span>Tổng đơn hàng</span><strong>{formatPrice(order.total)}</strong></div></section>
    </div>
    <div className="flow-receipt-actions"><button type="button" className="my-orders-refresh" onClick={() => { setResult(null); setAttempt(n => n + 1); }}>Cập nhật trạng thái</button><Link to="/my-orders" className="back-link">Đơn hàng của tôi</Link><Link to="/#featured" className="flow-primary">Tiếp tục mua sắm →</Link>{count > 0 && <Link className="back-link" to="/cart">Xem giỏ hàng còn lại ({count})</Link>}</div>
  </div>;
}
