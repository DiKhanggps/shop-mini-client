import { stages, orderStatusLabel } from "../utils/orderStatus";
import "../styles/my-orders.css";
export default function OrderProgress({ status }: { status: string }) {
  const current = stages.indexOf(status);
  return <section className="my-order-progress" aria-label="Tiến trình đơn hàng">
    <h2>Tiến trình đơn hàng</h2>
    {status === "cancelled" ? <p className="my-order-cancelled">Đơn hàng đã hủy.</p> : current < 0 ? <p>Trạng thái chưa xác định.</p> : <ol>{stages.map((stage, i) => <li key={stage} className={i < current ? "is-complete" : i === current ? "is-current" : ""} aria-current={i === current ? "step" : undefined}><span aria-hidden="true">{i < current ? "✓" : i + 1}</span><strong>{orderStatusLabel(stage)}</strong></li>)}</ol>}
    <p>Trạng thái hiện tại từ cửa hàng, không phải vị trí vận chuyển trực tiếp.</p>
  </section>;
}

