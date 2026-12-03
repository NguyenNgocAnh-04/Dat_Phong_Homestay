import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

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
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>Đăng ký tài khoản</h2>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <label>
          Họ và tên
          <input
            name="fullName"
            placeholder="Nguyễn Văn A"
            value={form.fullName}
            onChange={handleChange}
            required
          />
        </label>
        <label>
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
        <label>
          Số điện thoại
          <input
            name="phone"
            placeholder="0912345678"
            value={form.phone}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Mật khẩu
          <input
            name="password"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            value={form.password}
            onChange={handleChange}
            required
          />
        </label>
        <label>
          Nhập lại mật khẩu
          <input
            name="confirm"
            type="password"
            placeholder="Nhập lại mật khẩu"
            value={form.confirm}
            onChange={handleChange}
            required
          />
        </label>
        <button type="submit" disabled={loading}>
          {loading ? "Đang xử lý..." : "Đăng ký"}
        </button>
      </form>
      <p className="auth-footer">
        Đã có tài khoản? <Link to="/login">Đăng nhập</Link>
      </p>
    </div>
  );
}
