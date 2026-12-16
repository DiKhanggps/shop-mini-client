import { useEffect, useState } from "react";
import { Link } from "react-router";

const christmasSlide = {
  label: "Giáng sinh", title: "Giáng sinh,\nấm áp bên nhau.",
  description: "Ly tách, đĩa sứ và đồ trang trí cho những ngày sum họp.",
  image: "/images/shop-the-look/christmas-table.jpg",
  alt: "Bàn tiệc Giáng sinh với đĩa sứ, khăn trải bàn viền đỏ, nến và cây thông",
  link: "/?tag=christmas#catalog", action: "Khám phá Giáng sinh", theme: "christmas",
};

const everydaySlides = [
  { label: "Không gian sống", title: "Một góc nhà,\nmột khoảng bình yên.", description: "Đồ nội thất giản dị. Cảm giác thoải mái mỗi ngày.", image: "/images/muji/product-3-4.jpg", alt: "Ghế thư giãn và sofa trong phòng khách ngập ánh sáng", link: "/category/Nội thất", action: "Khám phá nội thất", theme: "living" },
  { label: "Hương thơm dịu nhẹ", title: "Thả lỏng tâm trí.\nTận hưởng hiện tại.", description: "Một làn hương quen, một nhịp sống chậm hơn.", image: "/images/muji/product-6-5.jpg", alt: "Máy khuếch tán tinh dầu trên bàn gỗ cạnh cửa sổ", link: "/category/Gia dụng", action: "Khám phá gia dụng", theme: "aroma" },
  { label: "Một chút ngọt ngào", title: "Niềm vui nhỏ\ncho ngày thêm ngon.", description: "Sôcôla đậm vị, dành cho những phút nghỉ của bạn.", image: "/images/muji/product-13-2.jpg", alt: "Sôcôla Tiramisu phủ hạt điều trên đĩa", link: "/category/Thực phẩm", action: "Khám phá thực phẩm", theme: "food" },
];

const SLIDE_INTERVAL = 5000;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export default function PromoBanner() {
  const [christmasAvailable, setChristmasAvailable] = useState(true);
  const slides = christmasAvailable ? [christmasSlide, ...everydaySlides] : everydaySlides;
  const slideCount = slides.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia(REDUCED_MOTION).matches);
  const [hovered, setHovered] = useState(false);
  const [pageHidden, setPageHidden] = useState(() => document.hidden);
  const slide = slides[active] ?? slides[0];
  // If the local Christmas scene is missing, preserve the three original slides.
  const removeChristmas = () => {
    setActive(previous => Math.max(0, previous - 1));
    setChristmasAvailable(false);
  };
  const moveSlide = (direction: number) => {
    setActive(previous => (previous + direction + slides.length) % slides.length);
  };
  const playing = !paused && !hovered && !pageHidden;

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION);
    const handleMotion = () => { if (media.matches) setPaused(true); };
    const handleVisibility = () => setPageHidden(document.hidden);
    media.addEventListener("change", handleMotion);
    document.addEventListener("visibilitychange", handleVisibility);
    everydaySlides.forEach(({ image }) => { const preload = new Image(); preload.src = image; });
    return () => {
      media.removeEventListener("change", handleMotion);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setActive((previous) => (previous + 1) % slideCount);
    }, SLIDE_INTERVAL);
    return () => window.clearTimeout(timer);
  }, [active, playing, slideCount]);

  return (
    <section
      className={`campaign${christmasAvailable ? " campaign--seasonal" : ""}`}
      aria-label="Bộ sưu tập nổi bật"
      aria-roledescription="trình chiếu"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        // Stop rotation for keyboard users while they read or use the slide.
        if (event.target.matches(":focus-visible") && !event.target.closest(".campaign-autoplay")) {
          setPaused(true);
        }
      }}
    >
      <div className={`campaign-stage campaign-${slide.theme}`}>
        <div className="campaign-inner">
          <div className="campaign-copy" key={slide.theme}>
            <span className="eyebrow">{slide.theme === "christmas" ? "THEMUZIHOUSE / CHRISTMAS 2026" : "THEMUZIHOUSE / EVERYDAY ESSENTIALS"}</span>
            <h1>{slide.title}</h1>
            <p>{slide.description}</p>
            <Link to={slide.link} className="btn campaign-cta">
              {slide.action}
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6" /></svg>
            </Link>
            {slide.theme === "christmas" && <small className="campaign-season-credit"></small>}
          </div>
        </div>
        <div className="campaign-photo">
          <img key={slide.image} src={slide.image} alt={slide.alt} fetchPriority="high" onError={slide.theme === "christmas" ? removeChristmas : undefined} />
        </div>
      </div>
      <div className="campaign-toolbar">
        <div className="campaign-tabs" role="group" aria-label="Chọn bộ sưu tập">
          {slides.map((item, index) => (
            <button type="button" key={item.label} className={index === active ? "selected" : ""} aria-pressed={index === active} onClick={() => setActive(index)}>
              <span className="campaign-tab-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
        <div className="campaign-counter" role="group" aria-label="Điều khiển trình chiếu">
          <span className="campaign-count" aria-live={playing ? "off" : "polite"} aria-atomic="true">
            {String(active + 1).padStart(2, "0")}<span> / {String(slides.length).padStart(2, "0")}</span>
          </span>
          <button type="button" className="campaign-arrow" aria-label="Slide trước" onClick={() => moveSlide(-1)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="campaign-arrow" aria-label="Slide tiếp theo" onClick={() => moveSlide(1)}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7" /></svg>
          </button>
          <button
            type="button"
            className="campaign-autoplay"
            aria-label={paused ? "Tiếp tục trình chiếu" : "Tạm dừng trình chiếu"}
            title={paused ? "Tiếp tục trình chiếu" : "Tạm dừng trình chiếu"}
            onClick={() => setPaused((previous) => !previous)}
          >
            {paused ? (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14l12-7z" fill="currentColor" /></svg>
            ) : (
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
