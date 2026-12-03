import { Link } from "react-router";

export default function NotFoundPage() {
  return (
    <div className="container status">
      <h2>404 – Không tìm thấy trang</h2>
      <p>Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.</p>
      <Link to="/" className="back-link">← Về trang chủ</Link>
    </div>
  );
}