import { Link } from "react-router";

export default function AboutPage() {
  return (
    <div className="container status about-page">
      <h2>Giới thiệu TheMuziHouse</h2>
      <p>
        Ứng dụng thương mại điện tử tối giản của môn Công nghệ lập trình hiện đại,
        xây dựng bằng React, TypeScript và React Router.
      </p>
      <Link to="/" className="back-link">← Khám phá sản phẩm</Link>
    </div>
  );
}