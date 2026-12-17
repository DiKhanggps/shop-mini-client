import { useEffect, useRef, useState } from "react";
import { nextImage, normalizeImages } from "../utils/productExperience";
type Props={images:string[];name:string};
export default function ProductGallery({images,name}:Props){
 const photos=normalizeImages(images);const [active,setActive]=useState(0),[open,setOpen]=useState(false),[zoom,setZoom]=useState(false);
 const selected=Math.min(active,Math.max(0,photos.length-1));
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const change=(delta:number)=>{setActive(v=>nextImage(v,delta,photos.length));setZoom(false);};
 useEffect(()=>{if(!open)return;const el=dialog.current;if(!el)return;const old=document.body.style.overflow;el.showModal();document.body.style.overflow="hidden";
 return()=>{el.close();document.body.style.overflow=old;};},[open]);
 function close(){setOpen(false);setZoom(false);requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}));}
 if(!photos.length)return <div className="product-gallery px-no-photo">Chưa có hình ảnh sản phẩm</div>;
 return <div className="product-gallery px-gallery">
  <div className="gallery-main px-main-photo"><button className="px-photo-open" ref={trigger} onClick={()=>setOpen(true)} aria-label={"Phóng to ảnh "+name}><img src={photos[selected]} alt={name+" — ảnh "+(selected+1)}/><small>⤢ Xem ảnh lớn</small></button>
  {photos.length>1&&<><button type="button" className="px-gallery-prev" onClick={()=>change(-1)} aria-label="Ảnh trước">‹</button><button type="button" className="px-gallery-next" onClick={()=>change(1)} aria-label="Ảnh sau">›</button></>}<span aria-live="polite">{selected+1} / {photos.length}</span></div>
  {photos.length>1&&<div className="gallery-thumbs" aria-label="Các góc nhìn sản phẩm">{photos.map((src,i)=><button key={src} type="button" className={i===selected?"selected":""} aria-label={"Xem ảnh "+(i+1)} aria-pressed={i===selected} onClick={()=>{setActive(i);setZoom(false);}}><img src={src} alt="" loading="lazy"/></button>)}</div>}
  {open&&<dialog ref={dialog} className="px-lightbox" aria-label={"Ảnh sản phẩm "+name} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}} onKeyDown={e=>{if(e.key==="ArrowLeft"){e.preventDefault();change(-1);}if(e.key==="ArrowRight"){e.preventDefault();change(1);}}}>
   <div className="px-lightbox-inner"><header><span>{name}</span><button type="button" onClick={close} aria-label="Đóng ảnh lớn">×</button></header>
   <div className={"px-lightbox-image"+(zoom?" is-zoomed":"")}><button type="button" onClick={()=>setZoom(v=>!v)} aria-label={zoom?"Thu nhỏ ảnh":"Phóng to ảnh"}><img src={photos[selected]} alt={name}/></button></div>
   <footer><button type="button" disabled={photos.length<2} onClick={()=>change(-1)}>← Trước</button><span aria-live="polite">{selected+1}/{photos.length}</span><button type="button" onClick={()=>setZoom(v=>!v)}>{zoom?"Thu nhỏ":"Phóng to"}</button><button type="button" disabled={photos.length<2} onClick={()=>change(1)}>Sau →</button></footer></div>
  </dialog>}
 </div>;
}
