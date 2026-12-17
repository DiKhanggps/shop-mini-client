import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

type EditorialSlide = {
  kind: "editorial";
  label: string;
  title: string;
  description: string;
  image: string;
  alt: string;
  link: string;
  action: string;
  theme: "christmas" | "living" | "aroma" | "food";
};
type ImageSlide = {
  kind: "image";
  label: string;
  image: string;
  alt: string;
  link?: string;
  action?: string;
};
type Slide = EditorialSlide | ImageSlide;
const slides: Slide[] = [
  { kind: "editorial", label: "Giáng sinh", title: "Giáng sinh,\nấm áp bên nhau.", description: "Ly tách, đĩa sứ và đồ trang trí cho những ngày sum họp.", image: "/images/shop-the-look/christmas-table.jpg", alt: "Bàn tiệc Giáng sinh với đĩa sứ, khăn trải bàn, nến và cây thông", link: "/?tag=christmas#catalog", action: "Khám phá Giáng sinh", theme: "christmas" },
  { kind: "image", label: "Áo mưa siêu nhẹ", image: "/images/banners/01.webp", alt: "Áo mưa đơn siêu nhẹ, hai kích cỡ M/L, nhiều màu sắc, khoảng 250 g, gấp gọn. Giá trên ảnh: 392.000 đồng, chỉ tham khảo." },
  { kind: "image", label: "Thu đông 2026", image: "/images/banners/02.webp", alt: "Bộ sưu tập thu đông 2026 với tám cách phối trang phục tông màu trung tính." },
  { kind: "image", label: "Bộ sưu tập nội thất", image: "/images/banners/03.webp", alt: "Bộ sưu tập nội thất gồm sofa, bàn, ghế thư giãn, ghế làm việc và bộ bàn ăn. Giá trên ảnh chỉ tham khảo.", link: "/?categoryId=5#catalog", action: "Xem nội thất đang bán" },
  { kind: "image", label: "Chuẩn bị cho chuyến đi", image: "/images/banners/04.webp", alt: "Gợi ý đồ dùng cho chuyến đi: vali, túi xách, ô, ba lô, đồ dùng cá nhân và phụ kiện." },
  { kind: "editorial", label: "Không gian sống", title: "Một góc nhà,\nmột khoảng bình yên.", description: "Đồ nội thất giản dị. Cảm giác thoải mái mỗi ngày.", image: "/images/muji/product-3-4.jpg", alt: "Ghế thư giãn và sofa trong phòng khách ngập ánh sáng", link: "/category/Nội thất", action: "Khám phá nội thất", theme: "living" },
  { kind: "editorial", label: "Hương thơm dịu nhẹ", title: "Thả lỏng tâm trí.\nTận hưởng hiện tại.", description: "Một làn hương quen, một nhịp sống chậm hơn.", image: "/images/muji/product-6-5.jpg", alt: "Máy khuếch tán tinh dầu trên bàn gỗ cạnh cửa sổ", link: "/category/Gia dụng", action: "Khám phá gia dụng", theme: "aroma" },
  { kind: "editorial", label: "Một chút ngọt ngào", title: "Niềm vui nhỏ\ncho ngày thêm ngon.", description: "Sôcôla đậm vị, dành cho những phút nghỉ của bạn.", image: "/images/muji/product-13-2.jpg", alt: "Sôcôla Tiramisu trên đĩa", link: "/category/Thực phẩm", action: "Khám phá thực phẩm", theme: "food" },
];
const INTERVAL = 6500;
const MOTION = "(prefers-reduced-motion: reduce)";

export default function PromoBanner() {
  const rootRef = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(MOTION).matches);
  const [hovered, setHovered] = useState(false);
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const [inView, setInView] = useState(true);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const slide = slides[active];
  const imageFailed = failedImages.includes(slide.image);
  const playing = !paused && !hovered && !pageHidden && inView;
  const move = (direction: number) => setActive(index => (index + direction + slides.length) % slides.length);
  const markFailed = () => setFailedImages(items => items.includes(slide.image) ? items : [...items, slide.image]);

  useEffect(() => {
    const media = window.matchMedia(MOTION);
    const motionChanged = () => { if (media.matches) setPaused(true); };
    const visibilityChanged = () => setPageHidden(document.hidden);
    media.addEventListener("change", motionChanged);
    document.addEventListener("visibilitychange", visibilityChanged);
    const observer = typeof IntersectionObserver === "undefined" ? null : new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.15 });
    if (rootRef.current) observer?.observe(rootRef.current);
    return () => {
      media.removeEventListener("change", motionChanged);
      document.removeEventListener("visibilitychange", visibilityChanged);
      observer?.disconnect();
    };
  }, []);

  // Preload only the next image rather than requesting the entire collection.
  useEffect(() => {
    const preload = new Image();
    preload.src = slides[(active + 1) % slides.length].image;
  }, [active]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => setActive(index => (index + 1) % slides.length), INTERVAL);
    return () => window.clearTimeout(timer);
  }, [active, playing]);

  return (
    <section ref={rootRef} className="tmh-showcase" aria-label="Bộ sưu tập nổi bật" aria-roledescription="trình chiếu"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      onFocusCapture={event => {
        if (event.target.matches(":focus-visible") && !event.target.closest(".tmh-showcase-play")) setPaused(true);
      }}
      onKeyDown={event => {
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault(); setPaused(true); move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className="tmh-showcase-stage"
        onTouchStart={event => { const point = event.touches[0]; touch.current = point ? { x: point.clientX, y: point.clientY } : null; }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current; touch.current = null;
          const end = event.changedTouches[0];
          if (!start || !end) return;
          const dx = end.clientX - start.x; const dy = end.clientY - start.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) { setPaused(true); move(dx < 0 ? 1 : -1); }
        }}>
        <div key={slide.image} className={`tmh-showcase-slide ${slide.kind === "editorial" ? `tmh-showcase-editorial tmh-showcase-${slide.theme}` : "tmh-showcase-art"}`} role="group" aria-roledescription="slide" aria-label={`${active + 1} / ${slides.length}: ${slide.label}`}>
          {slide.kind === "editorial" && <div className="tmh-showcase-copy">
            <span className="tmh-showcase-eyebrow">THEMUZIHOUSE / {slide.theme === "christmas" ? "CHRISTMAS 2026" : "EVERYDAY ESSENTIALS"}</span>
            <h2>{slide.title}</h2>
            <p>{slide.description}</p>
            <Link className="tmh-showcase-cta" to={slide.link}>{slide.action} <span aria-hidden="true">→</span></Link>
          </div>}
          <div className="tmh-showcase-visual">
            {imageFailed ? <div className="tmh-showcase-fallback" role="status">Không tải được ảnh: {slide.label}.</div> : <img src={slide.image} alt={slide.alt} width={slide.kind === "image" ? (active === 2 ? 1540 : 1534) : undefined} height={slide.kind === "image" ? 936 : undefined} fetchPriority={active === 0 ? "high" : "auto"} decoding="async" draggable={false} onError={markFailed} />}
          </div>
        </div>
        <button className="tmh-showcase-arrow tmh-showcase-prev" type="button" aria-label="Banner trước" onClick={() => move(-1)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8" /></svg></button>
        <button className="tmh-showcase-arrow tmh-showcase-next" type="button" aria-label="Banner tiếp theo" onClick={() => move(1)}><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg></button>
      </div>
      <div className="tmh-showcase-controls">
        <div className="tmh-showcase-caption" aria-live={playing ? "off" : "polite"}>
          <span className="tmh-showcase-label">{slide.label}</span>
          {slide.kind === "image" && <span className="tmh-showcase-note">Ảnh giới thiệu · Giá và mặt hàng trên ảnh chỉ tham khảo</span>}
        </div>
        <div className="tmh-showcase-dots" role="group" aria-label="Chọn banner">
          <button className="tmh-showcase-mobile-arrow" type="button" aria-label="Banner trước" onClick={() => move(-1)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 4-8 8 8 8" /></svg></button>
          {slides.map((item, index) => <button key={item.image} type="button" aria-label={`Banner ${index + 1}: ${item.label}`} title={item.label} aria-pressed={index === active} onClick={() => { setActive(index); setPaused(true); }}><span /></button>)}
          <button className="tmh-showcase-mobile-arrow" type="button" aria-label="Banner tiếp theo" onClick={() => move(1)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 4 8 8-8 8" /></svg></button>
        </div>
        <div className="tmh-showcase-actions">
          {slide.link && <Link className={`tmh-showcase-link${slide.kind === "editorial" ? " tmh-showcase-link-mobile" : ""}`} to={slide.link}>{slide.action} <span aria-hidden="true">→</span></Link>}
          <span className="tmh-showcase-count" aria-hidden="true">{String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}</span>
          <button className="tmh-showcase-play" type="button" aria-label={paused ? "Tiếp tục trình chiếu" : "Tạm dừng trình chiếu"} title={paused ? "Tiếp tục trình chiếu" : "Tạm dừng trình chiếu"} onClick={() => setPaused(value => !value)}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">{paused ? <path d="M8 5v14l12-7z" fill="currentColor" /> : <path d="M8 5v14M16 5v14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />}</svg>
          </button>
        </div>
      </div>
    </section>
  );
}
