export default function PromoBanner() {
  return (
    <section className="hero-banner" aria-label="Bộ sưu tập mùa mới">
      <div className="hero-grid">
        <div className="hero-content">
          <span className="hero-badge">BỘ SƯU TẬP MÙA MỚI 2026</span>
          <h1>Tối giản không gian sống cùng TheMuziHouse</h1>
          <p>
            Giảm ngay <strong>15%</strong> cho các dòng sản phẩm gia dụng, văn phòng phẩm
            và chăm sóc cá nhân thân thiện với môi trường.
          </p>

          <div className="hero-actions">
            <a href="#featured" className="hero-btn-primary">
              Khám phá ngay
            </a>
            <a href="#featured" className="hero-btn-secondary">
              Ưu đãi dưới 300k
            </a>
          </div>

          <ul className="hero-perks">
            <li>✓ Chất liệu tự nhiên</li>
            <li>✓ Đổi trả 30 ngày</li>
            <li>✓ Giao nhanh 24h</li>
          </ul>
        </div>

        <div className="hero-visual">
          <img
            src="/mb_aw_2026_1_.webp"
            alt="Bộ sưu tập Thu Đông 2026 MUJI"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}