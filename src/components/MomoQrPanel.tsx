import { useEffect, useRef, useState } from "react";
import { getMomoQr, reportMomoQr, paymentLabel } from "../services/orderService";
import type { OrderReceipt } from "../services/orderService";
import { formatPrice } from "../utils/format";
export default function MomoQrPanel({order,refresh,isOwner}:{order:OrderReceipt;refresh:()=>void;isOwner:boolean}) {
  const [image,setImage]=useState<string|null>(null);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [reference,setReference]=useState(order.qrClaimRef??"");
  const [ack,setAck]=useState(false);
  const [busy,setBusy]=useState(false);
  const lock=useRef(false);
  const pending=order.status==="pending"&&order.paymentStatus==="pending";
  const needsQr=pending&&!order.qrClaimRef;
  useEffect(()=>{
    if(!needsQr)return;
    const ctrl=new AbortController();
    getMomoQr(order.id,ctrl.signal).then(r=>{if(!ctrl.signal.aborted)setImage(r.image);}).catch(()=>{if(!ctrl.signal.aborted)setError("Không tải được mã QR. Hãy cập nhật trạng thái trước khi chuyển tiền.");}).finally(()=>{if(!ctrl.signal.aborted)setLoading(false);});
    return ()=>ctrl.abort();
  },[order.id,needsQr]);
  const valid=/^[a-zA-Z0-9_-]{4,80}$/.test(reference.trim());
  async function submit(){
    if(lock.current||!valid||!ack||!pending||!isOwner)return;
    lock.current=true;setBusy(true);setError("");
    try{await reportMomoQr(order.id,reference.trim());refresh();}
    catch(e){setError(e instanceof Error?e.message:"Không gửi được thông báo.");}
    finally{lock.current=false;setBusy(false);}
  }
  return <section className="tmh-momo-panel tmh-qr-panel" aria-label="MoMo QR cá nhân">
    <h2>{paymentLabel(order)}</h2>
    {!pending?<p>{order.paymentStatus==="paid"?"Quản trị viên đã xác minh giao dịch thực tế.":"Đơn đã hủy. Không chuyển tiền cho đơn này; liên hệ hỗ trợ nếu đã chuyển."}</p>:<>
      <p>Đơn #{order.id} đã được tạo. Đây là chuyển tiền thật vào ví cá nhân, không phải MoMo Sandbox. Không chuyển thêm lần nữa nếu đã gửi tiền.</p>
      <div className="tmh-qr-grid">
        {needsQr&&<div className="tmh-qr-image">{loading?<p role="status">Đang tải QR…</p>:image?<img src={image} alt="Mã QR nhận tiền MoMo do cửa hàng cung cấp" onError={()=>{setImage(null);setError("Ảnh QR không hợp lệ. Không chuyển tiền.");}}/>:<p>QR chưa sẵn sàng. Liên hệ cửa hàng; không tự chuyển tiền.</p>}</div>}
        <div><p>Số tiền cần chuyển</p><strong className="tmh-qr-amount">{formatPrice(order.total)}</strong><p>Nội dung chuyển tiền: <strong>TMH-{order.id}</strong></p><p>Kiểm tra đúng người nhận trong ứng dụng MoMo trước khi xác nhận. Nhập số tiền theo đơn, không dựa vào mã QR để tự tính tiền.</p></div>
      </div>
      {order.qrClaimRef&&<p role="status">Đã gửi mã {order.qrClaimRef}. Đang chờ Admin đối chiếu. Không chuyển tiền lần nữa.</p>}
      {isOwner&&<div className="tmh-qr-form"><label>Mã giao dịch trên biên nhận MoMo<input value={reference} maxLength={80} autoComplete="off" onChange={e=>setReference(e.target.value)} aria-invalid={!!reference&&!valid}/></label>{reference&&!valid&&<p className="flow-error">Mã giao dịch từ 4–80 ký tự chữ, số hoặc dấu gạch.</p>}<label className="tmh-qr-ack"><input type="checkbox" checked={ack} onChange={e=>setAck(e.target.checked)}/> Tôi đã chuyển tiền và kiểm tra đúng người nhận, số tiền, nội dung.</label><button type="button" className="flow-primary" disabled={busy||!ack||!valid} onClick={()=>void submit()}>{busy?"Đang gửi…":order.qrClaimRef?"Cập nhật mã giao dịch":"Tôi đã thanh toán – gửi đối soát"}</button></div>}
      <p className="flow-muted">Thông báo của khách hàng không xác nhận tiền đã vào ví. Admin phải đối soát thủ công.</p>
    </>}
    {error&&<p role="alert" className="flow-error">{error}</p>}
  </section>;
}
