import { NavLink, Outlet } from "react-router";
import "../styles/admin-workspace.css";

export default function AdminLayout() {
  return <div className="container tmh-admin-workspace">
    <aside className="tmh-admin-sidebar">
      <p>THEMUZIHOUSE / ADMIN</p><h2>Quản trị</h2>
      <nav aria-label="Điều hướng quản trị">
        <NavLink to="/admin/products">Sản phẩm</NavLink>
        <NavLink to="/admin/orders">Đơn hàng</NavLink>
        <NavLink to="/" end>Xem cửa hàng ↗</NavLink>
      </nav>
    </aside>
    <div className="tmh-admin-content"><Outlet /></div>
  </div>;
}
