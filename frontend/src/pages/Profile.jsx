import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({ fullName: "", phone: "", password: "" });
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/users/me")
      .then((res) => {
        const u = res.data.data;
        setForm({ fullName: u.fullName, phone: u.phone, password: "" });
        setEmail(u.email);
      })
      .catch((err) =>
        setMsg({ type: "error", text: err.response?.data?.message || "Lỗi tải dữ liệu" })
      )
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    try {
      const payload = { fullName: form.fullName, phone: form.phone };
      if (form.password) payload.password = form.password;  // chỉ gửi khi đổi mật khẩu
      const res = await api.put("/users/me", payload);
      updateUser(res.data.data);
      setForm({ ...form, password: "" });
      setMsg({ type: "success", text: "Cập nhật thành công" });
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Cập nhật thất bại" });
    }
  };

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="auth-card">
      <h2>Thông tin cá nhân</h2>
      {msg.text && <p className={msg.type}>{msg.text}</p>}
      <form onSubmit={handleSubmit}>
        <input value={email} disabled />
        <input name="fullName" value={form.fullName} onChange={handleChange} required />
        <input name="phone" value={form.phone} onChange={handleChange} required />
        <input name="password" type="password" placeholder="Mật khẩu mới (bỏ trống nếu không đổi)"
               value={form.password} onChange={handleChange} />
        <button>Lưu thay đổi</button>
      </form>
    </div>
  );
}