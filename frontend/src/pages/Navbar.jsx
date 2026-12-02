import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">MyApp</Link>
      <button className="burger" onClick={() => setOpen(!open)}>☰</button>
      <div className={`links ${open ? "show" : ""}`} onClick={() => setOpen(false)}>
        <Link to="/">Trang chủ</Link>
        {user ? (
          <>
            <Link to="/bookings">Lịch sử</Link>
            {user.role === "admin" && <Link to="/admin">Quản lý</Link>}
            <Link to="/profile">{user.fullName}</Link>
            <button onClick={handleLogout}>Đăng xuất</button>
          </>
        ) : (
          <>
            <Link to="/login">Đăng nhập</Link>
            <Link to="/register">Đăng ký</Link>
          </>
        )}
      </div>
    </nav>
  );
}