import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router";
import { getAllProducts } from "../services/productService";
import type { Product } from "../data/products";
import { formatPrice } from "../utils/format";
import "../styles/visual-search.css";

function pathKey(url: string) {
  try {
    const parsed = new URL(url, window.location.origin);
    if (parsed.origin !== window.location.origin) return "";
    return decodeURIComponent(parsed.pathname);
  } catch { return ""; }
}

export default function VisualSearch() {
  const dialog = useRef<HTMLDialogElement>(null);
  const request = useRef<AbortController | null>(null);
  const [preview, setPreview] = useState("");
  const [status, setStatus] = useState("");
  const [items, setItems] = useState<Product[]>([]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  useEffect(() => () => request.current?.abort(), []);
  function reset() {
    request.current?.abort();
    setPreview(""); setItems([]); setStatus("");
  }
  async function search(file: File) {
    reset();
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 5242880) {
      setStatus("Chọn ảnh JPG, PNG hoặc WebP tối đa 5 MB."); return;
    }
    const ctrl = new AbortController();
    request.current = ctrl;
    setPreview(URL.createObjectURL(file));
    setStatus("Đang tìm sản phẩm…");
    const timer = window.setTimeout(() => {
      if (!ctrl.signal.aborted) {ctrl.abort(); setStatus("Hết thời gian chờ. Hãy chọn lại ảnh.");}
    }, 25000);
    try {
      const [response, products] = await Promise.all([
        fetch("/visual/search", {method:"POST", body:file, signal:ctrl.signal, credentials:"omit"}),
        getAllProducts(ctrl.signal)
      ]);
      if (ctrl.signal.aborted) return;
      if (response.status === 422) {setStatus("Ảnh không đọc được hoặc vượt 24 megapixel.");return;}
      if (!response.ok) throw Error();
      const data: {paths: string[]} = await response.json();
      if (ctrl.signal.aborted) return;
      const ranks = new Map(data.paths.map((path,i) => [path,i] as const));
      const ranked = products.map(p => ({
        p, rank: Math.min(...[p.image,...(p.images || [])].map(url => ranks.get(pathKey(url)) ?? Infinity))
      })).filter(row => Number.isFinite(row.rank)).sort((a,b)=>a.rank-b.rank).slice(0,8);
      setItems(ranked.map(row=>row.p));
      setStatus(ranked.length ? "Sản phẩm gần nhất theo hình ảnh" : "Chưa có ảnh trong chỉ mục khớp với danh mục đang bán.");
    } catch {
      if (!ctrl.signal.aborted) setStatus("Không thể tìm ảnh. Kiểm tra dịch vụ AI và máy chủ cửa hàng.");
    } finally {window.clearTimeout(timer);}
  }
  return <>
    <button className="vs-camera" type="button" title="Tìm bằng hình ảnh" aria-label="Tìm bằng hình ảnh" onClick={()=>dialog.current?.showModal()}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 6.5h4l2-3h6l2 3h4a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="4"/></svg>
    </button>
    {createPortal(<dialog ref={dialog} className="vs-dialog" aria-label="Tìm bằng hình ảnh" onClose={reset}>
      <div className="vs-heading"><h2>Tìm bằng hình ảnh</h2><button type="button" aria-label="Đóng" onClick={()=>dialog.current?.close()}>×</button></div>
      <div className="vs-select">
        {preview && <img src={preview} alt="Ảnh tìm kiếm"/>}
        <div><label>{preview?"Đổi ảnh":"Chọn ảnh"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
          const file=e.target.files?.[0];e.target.value="";if(file) void search(file);
        }}/></label><small>JPG, PNG hoặc WebP · Tối đa 5 MB</small></div>
      </div>
      <p role="status">{status}</p>
      <div className="vs-grid">{items.map(p=><Link key={p.id} to={'/products/'+p.id} onClick={()=>dialog.current?.close()}>
        <img src={p.image} alt=""/><span>{p.name}</span><strong>{formatPrice(p.price)}</strong>
      </Link>)}</div>
    </dialog>, document.body)}
  </>;
}
