import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";
import {
  ArrowRightIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeOffIcon,
  SparklesIcon,
} from "../components/Icons";

const getPasswordStrength = (pw) => {
  if (!pw) return { level: "", label: "" };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 8 && /[A-Z]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw) && /[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { level: "is-weak", label: "Cơ bản" };
  if (score === 2) return { level: "is-mid", label: "Trung bình" };
  return { level: "is-strong", label: "Mạnh" };
};

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const strength = getPasswordStrength(form.password);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password.length < 6) {
      return setError("Mật khẩu phải có ít nhất 6 ký tự");
    }
    if (form.password !== form.confirm) {
      return setError("Mật khẩu nhập lại không khớp");
    }

    setLoading(true);
    try {
      const { confirm: _confirm, ...payload } = form;
      const res = await userApi.register(payload);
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
              <SparklesIcon size={15} />
              Thành viên mới StayNest
            </span>
            <h2>Tạo tài khoản chỉ trong 30 giây</h2>
            <p>
              Trải nghiệm quy trình đặt Homestay rõ ràng từ khâu chọn phòng, xem lịch trống đến
              xác nhận đặt phòng nhiều đêm.
            </p>
            <ul className="sn-auth-perks">
              <li>
                <CheckCircleIcon size={16} />
                Quản lý hồ sơ &amp; lịch sử đặt phòng tập trung
              </li>
              <li>
                <CheckCircleIcon size={16} />
                Không thu phí ẩn khi đặt qua hệ thống
              </li>
              <li>
                <CheckCircleIcon size={16} />
                Bảo mật mật khẩu chuẩn bcryptjs &amp; phiên JWT
              </li>
            </ul>
          </div>
          <div style={{ fontSize: "0.82rem", color: "rgba(255,255,255,0.72)" }}>
            Đã có tài khoản? Quay lại đăng nhập để giữ lịch đặt cũ của bạn.
          </div>
        </aside>

        <div className="sn-auth-form-panel">
          <h1>Đăng ký tài khoản</h1>
          <p className="sn-auth-sub">Điền thông tin cơ bản để bắt đầu đặt Homestay</p>

          {error && (
            <p className="banner err" role="alert">
              {error}
            </p>
          )}

          <form className="sn-form" onSubmit={handleSubmit}>
            <label className="sn-field">
              Họ và tên
              <input
                name="fullName"
                placeholder="Nguyễn Văn A"
                value={form.fullName}
                onChange={handleChange}
                required
              />
            </label>

            <div className="bk-grid-2">
              <label className="sn-field">
                Email
                <input
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label className="sn-field">
                Số điện thoại
                <input
                  name="phone"
                  placeholder="0912345678"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <label className="sn-field">
              Mật khẩu
              <div className="sn-input-wrap">
                <input
                  name="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  value={form.password}
                  onChange={handleChange}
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
              {form.password && (
                <div className={`sn-pw-meter ${strength.level}`}>
                  <div className="sn-pw-meter__bars">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span>Độ mạnh: {strength.label}</span>
                </div>
              )}
            </label>

            <label className="sn-field">
              Nhập lại mật khẩu
              <div className="sn-input-wrap">
                <input
                  name="confirm"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Nhập lại mật khẩu"
                  value={form.confirm}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="sn-eye-btn"
                  aria-label={showConfirm ? "Ẩn mật khẩu nhập lại" : "Hiện mật khẩu nhập lại"}
                  onClick={() => setShowConfirm((v) => !v)}
                >
                  {showConfirm ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </label>

            <button type="submit" className="sn-btn sn-btn--primary" disabled={loading}>
              {loading ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}
              {!loading && <ArrowRightIcon size={17} />}
            </button>
          </form>

          <p className="auth-footer">
            Đã có tài khoản?{" "}
            <Link to="/login" state={location.state}>
              Đăng nhập
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
