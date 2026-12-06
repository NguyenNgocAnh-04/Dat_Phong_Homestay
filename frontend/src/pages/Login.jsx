import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  ShieldCheckIcon,
} from "../components/Icons";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await userApi.login(form);
      login(res.data);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="sn-auth-page">
      <div className="sn-auth-shell">
        <aside className="sn-auth-visual">
          <div>
            <span className="sn-hero__eyebrow">
              <ShieldCheckIcon size={15} />
              Tài khoản StayNest
            </span>
            <h2>Chào mừng bạn quay lại</h2>
            <p>
              Đăng nhập để gửi yêu cầu giữ phòng nhanh chóng, đồng bộ giỏ đặt nhiều đêm và theo
              dõi tiến trình duyệt đơn theo thời gian thực.
            </p>
            <ul className="sn-auth-perks">
              <li>
                <CheckCircleIcon size={16} />
                Kiểm tra trùng lịch tự động theo khung giờ chuẩn
              </li>
              <li>
                <CheckCircleIcon size={16} />
                Lưu danh sách Homestay yêu thích tiện so sánh
              </li>
              <li>
                <CheckCircleIcon size={16} />
                Chủ động hủy đơn linh hoạt trước giờ nhận phòng
              </li>
            </ul>
          </div>
          <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.72)" }}>
            Cần hỗ trợ tài khoản? Hotline 1900 6868 (07:00 – 22:00)
          </div>
        </aside>

        <div className="sn-auth-form-panel">
          <h1>Đăng nhập</h1>
          <p className="sn-auth-sub">Nhập email và mật khẩu để truy cập hệ thống</p>

          {error && (
            <p className="banner err" role="alert">
              {error}
            </p>
          )}

          <form className="sn-form" onSubmit={handleSubmit}>
            <label className="sn-field">
              Email
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </label>

            <label className="sn-field">
              Mật khẩu
              <div className="sn-input-wrap">
                <input
                  name="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Nhập mật khẩu"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="sn-eye-btn"
                  aria-label={showPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="sn-btn sn-btn--primary" disabled={loading}>
              {loading ? "Đang xác thực..." : "Đăng nhập"}
              {!loading && <ArrowRightIcon size={17} />}
            </button>
          </form>

          <p className="auth-footer">
            Chưa có tài khoản?{" "}
            <Link to="/register" state={location.state}>
              Đăng ký ngay
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
