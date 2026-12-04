import { useEffect, useState } from "react";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    avatar: "",
    password: "",
  });
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("user");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let alive = true;
    userApi
      .getMe()
      .then((res) => {
        if (!alive) return;
        const u = res.data;
        setForm({
          fullName: u.fullName || "",
          phone: u.phone || "",
          avatar: u.avatar || "",
          password: "",
        });
        setEmail(u.email || "");
        setRole(u.role || "user");
      })
      .catch((err) => {
        if (alive) setMsg({ type: "error", text: err.message });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (form.password && form.password.length < 6) {
      return setMsg({ type: "error", text: "Mật khẩu mới tối thiểu 6 ký tự" });
    }

    setSaving(true);
    try {
      const payload = {
        fullName: form.fullName,
        phone: form.phone,
        avatar: form.avatar,
      };
      if (form.password) payload.password = form.password;
      const res = await userApi.updateMe(payload);
      updateUser(res.data);
      setForm((prev) => ({ ...prev, password: "" }));
      setMsg({ type: "success", text: res.message || "Cập nhật thành công" });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <p className="center">Đang tải thông tin cá nhân...</p>;

  return (
    <div className="auth-card">
      <h2>Thông tin cá nhân</h2>
      {form.avatar && (
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <img
            src={form.avatar}
            alt={form.fullName}
            style={{ width: 84, height: 84, borderRadius: "50%", objectFit: "cover" }}
          />
        </div>
      )}
      {msg.text && (
        <p className={msg.type} role="status">
          {msg.text}
        </p>
      )}
      <form onSubmit={handleSubmit}>
        <label>
          Email (không thể thay đổi)
          <input value={email} disabled />
        </label>
        <label>
          Vai trò
          <input value={role === "admin" ? "Quản trị viên" : "Khách hàng"} disabled />
        </label>
        <label>
          Họ và tên
          <input name="fullName" value={form.fullName} onChange={handleChange} required />
        </label>
        <label>
          Số điện thoại
          <input name="phone" value={form.phone} onChange={handleChange} required />
        </label>
        <label>
          Ảnh đại diện (URL)
          <input
            name="avatar"
            placeholder="https://..."
            value={form.avatar}
            onChange={handleChange}
          />
        </label>
        <label>
          Mật khẩu mới (bỏ trống nếu giữ nguyên)
          <input
            name="password"
            type="password"
            placeholder="Tối thiểu 6 ký tự"
            value={form.password}
            onChange={handleChange}
          />
        </label>
        <button type="submit" disabled={saving}>
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </form>
    </div>
  );
}
