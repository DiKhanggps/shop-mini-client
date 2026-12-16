import { useState } from "react";

type Props = { images: string[]; name: string };
export default function ProductGallery({ images, name }: Props) {
  const [active, setActive] = useState(0);
  return <div className="product-gallery">
    <div className="gallery-main"><img src={images[active] || images[0]} alt={`${name} — góc nhìn ${active + 1}`}/><span>{active + 1} / {images.length}</span></div>
    {images.length > 1 && <div className="gallery-thumbs" aria-label="Các góc nhìn sản phẩm">{images.map((src,index) => <button key={src} type="button" className={index === active ? "selected" : ""} aria-label={`Xem ảnh ${index + 1} của ${name}`} aria-pressed={index === active} onClick={() => setActive(index)}><img src={src} alt="" loading="lazy"/></button>)}</div>}
    <p className="gallery-hint">{images.length > 1 ? "Chọn ảnh để xem chi tiết sản phẩm" : "Hình ảnh sản phẩm"}</p>
  </div>;
}
