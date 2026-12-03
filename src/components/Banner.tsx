import { useEffect, useState } from "react";

type SlideItem = {
  id: number;
  image: string;
  alt: string;
  link?: string;
};

const SLIDES: SlideItem[] = [
  {
    id: 1,
    image: "/image.png",
    alt: "Chương trình nổi bật MUJI 1",
    link: "#featured",
  },
  {
    id: 2,
    image: "/86f4188b-c43b-49ff-a889-4d8d64f1ce68.jpg",
    alt: "Chương trình nổi bật MUJI 2",
    link: "#featured",
  },
  {
    id: 3,
    image: "/mb_2906.webp",
    alt: "Chương trình nổi bật MUJI 3",
    link: "#featured",
  },
  {
    id: 4,
    image: "/mb_banner_travel_1__2.webp",
    alt: "Bộ sưu tập du lịch MUJI",
    link: "#featured",
  },
  {
    id: 5,
    image: "/artboard_4_2.webp",
    alt: "Bộ sưu tập mới MUJI",
    link: "#featured",
  },
  {
    id: 6,
    image: "/mb_aw_2026_1_.webp",
    alt: "Bộ sưu tập Thu Đông 2026 MUJI",
    link: "#featured",
  },
];

export default function Banner() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev === 0 ? SLIDES.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
  };

  useEffect(() => {
    if (isPaused || SLIDES.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev === SLIDES.length - 1 ? 0 : prev + 1));
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      className="banner-carousel"
      aria-label="Chương trình nổi bật"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div
        className="carousel-track"
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {SLIDES.map((slide) => (
          <a key={slide.id} href={slide.link || "#featured"} className="carousel-slide">
            <img src={slide.image} alt={slide.alt} />
          </a>
        ))}
      </div>

      {SLIDES.length > 1 && (
        <>
          <button
            type="button"
            className="carousel-arrow prev"
            onClick={prevSlide}
            aria-label="Banner trước"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <button
            type="button"
            className="carousel-arrow next"
            onClick={nextSlide}
            aria-label="Banner tiếp theo"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>

          <div className="carousel-dots" role="tablist" aria-label="Chọn slide">
            {SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                className={`carousel-dot ${idx === currentIndex ? "active" : ""}`}
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Slide ${idx + 1}`}
                aria-selected={idx === currentIndex}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}