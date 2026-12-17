import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../hooks/useAuth";
import { getAdminOrders, getOrderById, paymentLabel, syncMomo, reviewMomoQr, updateOrderStatus } from "../../services/orderService";
import type { AdminOrder, OrderReceipt, OrderStatus } from "../../services/orderService";
import { getErrorMessage } from "../../services/api";
import { formatPrice } from "../../utils/format";
import { orderStatusLabel } from "../../utils/orderStatus";
import "../../styles/admin-orders.css";
import "../../styles/checkout-v4.css";

const STATUSES: OrderStatus[] = ["pending", "confirmed", "shipping", "done", "cancelled"];
const NEXT: Record<OrderStatus, OrderStatus[]> = { pending: ["confirmed", "cancelled"], confirmed: ["shipping", "cancelled"], shipping: ["done"], done: [], cancelled: [] };
const allowed = (status: string) => Object.hasOwn(NEXT, status) ? NEXT[status as OrderStatus] : [];
const allowedFor = (order: OrderReceipt) => (order.paymentMethod === "momo" || order.paymentMethod === "momo_qr") ? (order.paymentStatus === "paid" ? allowed(order.status).filter(s=>s!=="cancelled") : []) : allowed(order.status);
const PAGE_SIZE = 12;
function dateText(value: string) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "—" : d.toLocaleString("vi-VN"); }
function dateKey(value: string) { const d = new Date(value); return Number.isNaN(d.getTime()) ? "" : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; }
function Status({ status }: {status: string}) { return <span className={`tmh-ao-status tmh-ao-${STATUSES.includes(status as OrderStatus) ? status : "unknown"}`}>{orderStatusLabel(status)}</span>; }
export default function AdminOrdersPage() { const { user } = useAuth(); return user?.role === "admin" ? <OrderManager key={user.id} /> : null; }

function OrderManager() {
  const [rows,setRows] = useState<AdminOrder[] | null>(null);
  const [error,setError] = useState(""); const [message,setMessage] = useState("");
  const [attempt,setAttempt] = useState(0); const [keyword,setKeyword] = useState("");
  const [status,setStatus] = useState("all"); const [from,setFrom] = useState(""); const [to,setTo] = useState("");
  const [page,setPage] = useState(1); const [selected,setSelected] = useState<number | null>(null);
  useEffect(() => { const ctrl = new AbortController(); getAdminOrders(ctrl.signal).then(data => { if (!ctrl.signal.aborted) { if (!Array.isArray(data)) throw new Error("Danh sách đơn hàng không hợp lệ."); setRows(data); setError(""); } }).catch(err => { if (!ctrl.signal.aborted) { setRows(null); setError(getErrorMessage(err)); } }); return () => ctrl.abort(); },[attempt]);
  const refresh = () => { setRows(null); setError(""); setAttempt(n=>n+1); };
  const all = rows ?? [];
  const dateError = !!(from && to && from > to);
  const q = keyword.trim().toLocaleLowerCase("vi-VN");
  const filtered = dateError ? [] : all.filter(o => {
    const day = dateKey(o.createdAt);
    return (status === "all" || o.status === status) && (!q || `${o.id} #${o.id} ${o.customerName} ${o.phone}`.toLocaleLowerCase("vi-VN").includes(q)) && (!from || (day && day >= from)) && (!to || (day && day <= to));
  });
  const pages = Math.max(1, Math.ceil(filtered.length/PAGE_SIZE)); const current = Math.min(page,pages);
  const visible = filtered.slice((current-1)*PAGE_SIZE,current*PAGE_SIZE);
  const done = all.filter(o=>o.status === "done");
  return <main className="container tmh-admin-orders">
    <header className="tmh-ao-heading"><div><p>THEMUZIHOUSE / ADMIN</p><h1>Quản trị đơn hàng</h1><span>Theo dõi, xác nhận và xử lý đơn hàng của khách hàng.</span></div><button type="button" onClick={refresh}>Tải lại danh sách</button></header>
    {message && <p className="tmh-ao-success" role="status">{message}</p>}
    {error && <p className="tmh-ao-error" role="alert">{error}</p>}
    {rows && <div className="tmh-ao-stats">{[["Tổng đơn hàng",all.length],["Đang xử lý",all.filter(o=>["pending","confirmed","shipping"].includes(o.status)).length],["Hoàn thành",done.length],["Giá trị đơn hoàn thành",formatPrice(done.reduce((sum,o)=>sum+Number(o.total),0))]].map(([label,value])=><div key={label}><span>{label}</span><strong>{value}</strong></div>)}</div>}
    <section className="tmh-ao-panel" aria-label="Danh sách đơn hàng">
      <div className="tmh-ao-filters">
        <label>Tìm kiếm<input value={keyword} placeholder="Mã đơn, tên, số điện thoại" onChange={e=>{setKeyword(e.target.value);setPage(1);}} /></label>
        <label>Trạng thái<select value={status} onChange={e=>{setStatus(e.target.value);setPage(1);}}><option value="all">Tất cả</option>{STATUSES.map(s=><option key={s} value={s}>{orderStatusLabel(s)}</option>)}</select></label>
        <label>Từ ngày<input type="date" value={from} onChange={e=>{setFrom(e.target.value);setPage(1);}} aria-invalid={dateError}/></label>
        <label>Đến ngày<input type="date" value={to} onChange={e=>{setTo(e.target.value);setPage(1);}} aria-invalid={dateError}/></label>
      </div>
      {dateError && <p className="tmh-ao-error" role="alert">Ngày bắt đầu không được sau ngày kết thúc.</p>}
      {!rows && !error && <p role="status">Đang tải đơn hàng…</p>}
      {rows && !dateError && <><p>{filtered.length} đơn hàng phù hợp</p>{visible.length === 0 ? <p>Không có đơn hàng phù hợp.</p> : <div className="tmh-ao-tablewrap"><table><thead><tr><th>Mã đơn</th><th>Người nhận</th><th>Ngày đặt</th><th>Tổng tiền</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>{visible.map(o=><tr key={o.id}><td>#{o.id}</td><td>{o.customerName}<small>{o.phone}</small></td><td>{dateText(o.createdAt)}</td><td>{formatPrice(o.total)}</td><td><Status status={o.status}/>{(o.paymentMethod==="momo"||o.paymentMethod==="momo_qr")&&<small>{paymentLabel(o)}</small>}</td><td><button type="button" onClick={()=>setSelected(o.id)}>Chi tiết / Cập nhật</button></td></tr>)}</tbody></table></div>}<div className="tmh-ao-pagination"><button type="button" disabled={current<=1} onClick={()=>setPage(current-1)}>Trước</button><span>Trang {current}/{pages}</span><button type="button" disabled={current>=pages} onClick={()=>setPage(current+1)}>Sau</button></div></>}
    </section>
    {selected!==null && <OrderDialog key={selected} id={selected} close={()=>setSelected(null)} onSaved={order=>{setRows(old=>old?.map(o=>o.id===order.id?{...o,status:order.status}:o)??null);setMessage(`Đã cập nhật đơn #${order.id}: ${orderStatusLabel(order.status)}.`);refresh();}} />}
  </main>;
}

function OrderDialog({id,close,onSaved}:{id:number;close:()=>void;onSaved:(order:OrderReceipt)=>void}) {
  const dialog = useRef<HTMLDialogElement>(null); const alive = useRef(false); const lock = useRef(false);
  const [order,setOrder] = useState<OrderReceipt|null>(null); const [error,setError] = useState(""); const [attempt,setAttempt] = useState(0);
  const [target,setTarget] = useState(""); const [confirmCancel,setConfirmCancel] = useState(false); const [busy,setBusy] = useState(false); const [saved,setSaved] = useState("");
  useEffect(()=>{ alive.current=true; const node=dialog.current; const oldOverflow=document.body.style.overflow; const trigger=document.activeElement; node?.showModal(); document.body.style.overflow="hidden"; return ()=>{alive.current=false;node?.close();document.body.style.overflow=oldOverflow;if(trigger instanceof HTMLElement && trigger.isConnected)trigger.focus({preventScroll:true});}; },[]);
  useEffect(()=>{const ctrl=new AbortController();getOrderById(id,ctrl.signal).then(data=>{if(!ctrl.signal.aborted){setOrder(data);setTarget("");setConfirmCancel(false);setError("");}}).catch(err=>{if(!ctrl.signal.aborted)setError(getErrorMessage(err));});return()=>ctrl.abort();},[id,attempt]);
  const [qrRef,setQrRef]=useState(""); const [qrAmount,setQrAmount]=useState(""); const [qrAck,setQrAck]=useState(false); const [qrAction,setQrAction]=useState<"confirm"|"cancel">("confirm");
  function reload(){setQrRef("");setQrAmount("");setQrAck(false);setOrder(null);setTarget("");setConfirmCancel(false);setError("");setSaved("");setAttempt(n=>n+1);}
  async function reconcilePayment(){
    if(lock.current)return;lock.current=true;setBusy(true);setError("");
    try {await syncMomo(id);const updated=await getOrderById(id);if(alive.current){setOrder(updated);setSaved("Đã kiểm tra thanh toán.");onSaved(updated);}}
    catch(err){if(alive.current)setError(getErrorMessage(err));}
    finally{lock.current=false;if(alive.current)setBusy(false);}
  }
  async function review(){
    if(lock.current||!order||!qrAck||order.paymentMethod!=="momo_qr"||order.paymentStatus!=="pending")return;
    if(qrAction==="confirm"&&(!order.qrClaimRef||qrRef.trim().toUpperCase()!==order.qrClaimRef||!/^\d+$/.test(qrAmount)||Number(qrAmount)!==order.total))return;
    lock.current=true;setBusy(true);setError("");setSaved("");
    try{await reviewMomoQr(id,qrAction,qrRef.trim(),qrAction==="confirm"?Number(qrAmount):0);const updated=await getOrderById(id);if(alive.current){setOrder(updated);setQrAck(false);setSaved("Đã lưu kết quả đối soát.");onSaved(updated);}}
    catch(err){if(alive.current)setError(getErrorMessage(err));}finally{lock.current=false;if(alive.current)setBusy(false);}
  }
  async function save(){
    if(lock.current||!order||!allowedFor(order).includes(target as OrderStatus)||(target==="cancelled"&&!confirmCancel))return;
    lock.current=true;setBusy(true);setError("");setSaved("");
    try { const updated=await updateOrderStatus(id,target as OrderStatus,order.status); if(alive.current){setOrder(updated);setTarget("");setConfirmCancel(false);setSaved("Đã lưu trạng thái mới.");onSaved(updated);} }
    catch(err){if(alive.current){setError(`${getErrorMessage(err)} Hãy tải lại chi tiết trước khi thử tiếp.`);setTarget("");setConfirmCancel(false);setOrder(null);}}
    finally{lock.current=false;if(alive.current)setBusy(false);}
  }
  return <dialog ref={dialog} className="tmh-ao-dialog" aria-labelledby="tmh-ao-dialog-title" onCancel={e=>{e.preventDefault();if(!lock.current)close();}}>
    <header><div><p>THEMUZIHOUSE / ADMIN</p><h2 id="tmh-ao-dialog-title">Chi tiết đơn hàng #{id}</h2></div><button type="button" disabled={busy} onClick={close} aria-label="Đóng">×</button></header>
    <div className="tmh-ao-dialog-body">
      {error && <p className="tmh-ao-error" role="alert">{error}</p>}{saved && <p className="tmh-ao-success" role="status">{saved}</p>}
      {!order && !error && <p role="status">Đang tải chi tiết…</p>}
      {order && <><Status status={order.status}/><dl><dt>Người nhận</dt><dd>{order.customerName}</dd><dt>Điện thoại</dt><dd>{order.phone}</dd><dt>Địa chỉ</dt><dd>{order.address}</dd><dt>Ngày đặt</dt><dd>{dateText(order.createdAt)}</dd><dt>Thanh toán</dt><dd>{paymentLabel(order)}</dd></dl>
      <h3>Sản phẩm đã đặt</h3><div className="tmh-ao-tablewrap"><table><thead><tr><th>Sản phẩm</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>{order.items.map(item=><tr key={item.productId}><td>{item.name}</td><td>{item.quantity}</td><td>{formatPrice(item.unitPrice)}</td><td>{formatPrice(item.unitPrice*item.quantity)}</td></tr>)}</tbody></table></div><p className="tmh-ao-total">Tổng tiền: <strong>{formatPrice(order.total)}</strong></p>
      {order.paymentMethod==="momo_qr"&&<section className="tmh-ao-update tmh-qr-review"><h3>Đối soát MoMo QR cá nhân</h3><p>Mã chuyển tiền của khách: <strong>{order.qrClaimRef??"Chưa gửi"}</strong></p>{order.qrVerifiedRef&&<p>Mã đã xác minh: <strong>{order.qrVerifiedRef}</strong></p>}{order.paymentStatus==="pending"&&order.status==="pending"&&<><p>Kiểm tra lịch sử ví MoMo thực tế, đúng số tiền, nội dung TMH-{order.id}, người nhận và mã giao dịch chưa dùng cho đơn khác. Không xác nhận chỉ dựa vào lời khách.</p><label>Thao tác<select value={qrAction} disabled={busy} onChange={e=>{setQrAction(e.target.value==="cancel"?"cancel":"confirm");setQrAck(false);}}><option value="confirm">Xác nhận đã nhận tiền</option><option value="cancel">Hủy đơn chưa nhận tiền</option></select></label>{qrAction==="confirm"?<><label>Mã giao dịch thực tế<input value={qrRef} maxLength={80} onChange={e=>{setQrRef(e.target.value);setQrAck(false);}}/></label><label>Số tiền thực nhận (đ)<input inputMode="numeric" value={qrAmount} onChange={e=>{setQrAmount(e.target.value);setQrAck(false);}}/></label>{qrAmount&&(!/^\d+$/.test(qrAmount)||Number(qrAmount)!==order.total)&&<p className="tmh-ao-error">Số tiền phải đúng tổng đơn.</p>}{qrRef&&qrRef.trim().toUpperCase()!==order.qrClaimRef&&<p className="tmh-ao-error">Mã không khớp mã khách gửi.</p>}</>:<p className="tmh-ao-error">Chỉ hủy nếu chắc chắn chưa nhận tiền. Đơn sẽ hoàn kho, không thể phục hồi; nếu đã nhận hoặc chưa rõ, không hủy.</p>}<label className="tmh-ao-cancel"><input type="checkbox" checked={qrAck} disabled={busy} onChange={e=>setQrAck(e.target.checked)}/>{qrAction==="confirm"?"Tôi đã kiểm tra ví và xác nhận đã nhận đúng giao dịch.":"Tôi đã kiểm tra ví và xác nhận chưa nhận khoản tiền này."}</label><button type="button" disabled={busy||!qrAck||(qrAction==="confirm"&&(!order.qrClaimRef||qrRef.trim().toUpperCase()!==order.qrClaimRef||!/^\d+$/.test(qrAmount)||Number(qrAmount)!==order.total))} onClick={()=>void review()}>{qrAction==="confirm"?"Xác nhận thanh toán":"Hủy đơn và hoàn tồn kho"}</button></>}</section>}
      {allowedFor(order).length ? <div className="tmh-ao-update"><label>Trạng thái tiếp theo<select value={target} disabled={busy} onChange={e=>{setTarget(e.target.value);setConfirmCancel(false);setSaved("");}}><option value="">Chọn trạng thái</option>{allowedFor(order).map(s=><option key={s} value={s}>{orderStatusLabel(s)}</option>)}</select></label>{target==="cancelled" && <label className="tmh-ao-cancel"><input type="checkbox" checked={confirmCancel} disabled={busy} onChange={e=>setConfirmCancel(e.target.checked)}/> Tôi xác nhận hủy đơn, hoàn trả tồn kho. Không thể khôi phục đơn đã hủy.</label>}</div> : <p>{(order.paymentMethod==="momo"||order.paymentMethod==="momo_qr") && order.paymentStatus==="pending" ? "Chờ xác nhận thanh toán trước khi xử lý đơn." : "Không còn thao tác chuyển trạng thái hợp lệ. Hủy đơn MoMo đã thanh toán cần quy trình hoàn tiền riêng."}</p>}</>}
    </div>
    <footer>{order?.paymentMethod==="momo"&&order.paymentStatus==="pending"&&<button type="button" disabled={busy} onClick={()=>void reconcilePayment()}>Đối soát MoMo</button>}<button type="button" disabled={busy} onClick={reload}>Tải lại chi tiết</button><button type="button" disabled={busy} onClick={close}>Đóng</button><button type="button" className="tmh-ao-primary" disabled={busy||!order||!target||(target==="cancelled"&&!confirmCancel)} onClick={save}>{busy?"Đang lưu…":"Lưu trạng thái"}</button></footer>
  </dialog>;
}
