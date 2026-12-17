import { Link } from "react-router";
import "../styles/brand-story.css";

export default function BrandStory() {
  return (
    <section className="tmh-brand-story" aria-labelledby="tmh-story-heading">
      <figure className="tmh-story-primary">
        <img
          src="/images/muji/product-3-4.jpg"
          alt="Góc phòng khách với ghế bập bênh, sofa và ánh sáng tự nhiên"
          width={1200}
          height={1200}
          loading="lazy"
          decoding="async"
        />
        <figcaption>THEMUZIHOUSE <span aria-hidden="true">/</span> Không gian sống</figcaption>
      </figure>

      <div className="tmh-story-editorial">
        <div className="tmh-story-copy">
          <p className="tmh-story-kicker"><span aria-hidden="true">01 /</span> Sống chậm cùng TheMuziHouse</p>
          <h2 id="tmh-story-heading">Vẻ đẹp của những điều giản dị.</h2>
          <p className="tmh-story-lead">Nhà là nơi ta được là chính mình.</p>
          <p className="tmh-story-description">Không cần quá nhiều để thấy đủ đầy. Chỉ cần những món đồ bạn yêu, trong một không gian thuộc về bạn.</p>
          <Link to="/about" className="tmh-story-link">
            Câu chuyện của chúng mình
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
              <path d="M3 12h17m-6-6 6 6-6 6" />
            </svg>
          </Link>
        </div>
        <figure className="tmh-story-detail">
          <img
            src="/images/muji/product-3-5.jpg"
            alt="Ghế thư giãn màu kem cùng gối tựa và bàn gỗ nhỏ"
            width={1200}
            height={1200}
            loading="lazy"
            decoding="async"
          />
          <figcaption><span aria-hidden="true">02 /</span> Một góc nhỏ để nghỉ ngơi.</figcaption>
        </figure>
      </div>
    </section>
  );
}
