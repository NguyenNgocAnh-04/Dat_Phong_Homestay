import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand" onClick={() => setOpen(false)}>
        Homestay Booking
      </Link>
      <button
        type="button"
        className="burger"
        aria-label="Mở menu điều hướng"
        onClick={() => setOpen((prev) => !prev)}
      >
        ☰
      </button>
      <div className={`links ${open ? "show" : ""}`} onClick={() => setOpen(false)}>
        <NavLink to="/" end>
          Trang chủ
        </NavLink>
        {user ? (
          <>
            {user.role === "admin" && (
              <NavLink to="/admin/rooms">Quản lý phòng</NavLink>
            )}
            <NavLink to="/profile">{user.fullName}</NavLink>
            <button type="button" className="nav-logout" onClick={handleLogout}>
              Đăng xuất
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Đăng nhập</NavLink>
            <NavLink to="/register">Đăng ký</NavLink>
          </>
        )}
      </div>
    </nav>
  );
}
