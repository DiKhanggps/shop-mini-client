import type { ReactNode } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth";

type Props = {
  children: ReactNode;
  role?: "admin";
};

export default function ProtectedRoute({ children, role }: Props) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <p className="container status" role="status">
        Đang kiểm tra đăng nhập...
      </p>
    );
  }

  if (!user) {
    const from = location.pathname + location.search + location.hash;
    return <Navigate to="/login" replace state={{ from }} />;
  }

  if (role && user.role !== role) {
    return (
      <div className="container status error">
        <p role="alert">Bạn không có quyền truy cập trang này.</p>
        <Link to="/">Quay lại trang chủ</Link>
      </div>
    );
  }

  return <>{children}</>;
}
