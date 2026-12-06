import { useEffect, useState } from "react";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";
import { CheckCircleIcon, EyeIcon, EyeOffIcon, ShieldCheckIcon } from "../components/Icons";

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
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [showPw, setShowPw] = useState(false);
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
        setAvatarFailed(false);
      })
      .catch((err) => {
        if (alive) setMsg({ type: "err", text: err.message });
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, []);

  const handleChange = (e) => {
    if (e.target.name === "avatar") {
      setAvatarFailed(false);
    }
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (form.password && form.password.length < 6) {
      return setMsg({ type: "err", text: "Mật khẩu mới tối thiểu 6 ký tự" });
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
      setMsg({ type: "ok", text: res.message || "Cập nhật hồ sơ thành công" });
    } catch (err) {
      setMsg({ type: "err", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const initials = (form.fullName || email || "U")
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  if (loading) {
    return (
      <main className="sn-page-wrap">
        <div className="sn-profile-layout">
          <div className="sn-skeleton sn-skeleton--box" />
          <div className="sn-skeleton sn-skeleton--gallery" />
        </div>
      </main>
    );
  }

  return (
    <main className="sn-page-wrap">
      <header className="top">
        <div>
          <h1>Hồ sơ cá nhân</h1>
          <p>Quản lý thông tin liên hệ và bảo mật tài khoản của bạn</p>
        </div>
      </header>

      <div className="sn-profile-layout">
        <aside className="sn-profile-card">
          <div className="sn-avatar-lg">
            {form.avatar && !avatarFailed ? (
              <img
                src={form.avatar}
                alt={form.fullName}
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              initials
            )}
          </div>
          <h3 style={{ margin: "0 0 4px", color: "var(--navy-900)" }}>
            {form.fullName || "Thành viên"}
          </h3>
          <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: "0.88rem" }}>
            {email}
          </p>
          <span className={`tag ${role}`}>
            {role === "admin" ? "Quản trị viên (Admin)" : "Khách hàng (User)"}
          </span>

          <div
            style={{
              marginTop: 18,
              paddingTop: 14,
              borderTop: "1px solid var(--line)",
              textAlign: "left",
              fontSize: "0.84rem",
              color: "var(--muted)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <ShieldCheckIcon size={15} />
              <span>Số điện thoại: {form.phone || "Chưa cập nhật"}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CheckCircleIcon size={15} />
              <span>Thông tin dùng để xác nhận đặt phòng</span>
            </div>
          </div>
        </aside>

        <section className="sn-panel">
          <h3>Cập nhật thông tin</h3>
          {msg.text && (
            <p className={`banner ${msg.type}`} role="status">
              {msg.text}
            </p>
          )}
          <form className="sn-form" onSubmit={handleSubmit}>
            <div className="bk-grid-2">
              <label className="sn-field">
                Email (không thể thay đổi)
                <input value={email} disabled />
              </label>
              <label className="sn-field">
                Vai trò hệ thống
                <input
                  value={role === "admin" ? "Quản trị viên" : "Khách hàng"}
                  disabled
                />
              </label>
            </div>

            <div className="bk-grid-2">
              <label className="sn-field">
                Họ và tên
                <input
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                />
              </label>
              <label className="sn-field">
                Số điện thoại
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>

            <label className="sn-field">
              Ảnh đại diện (URL)
              <input
                name="avatar"
                placeholder="https://..."
                value={form.avatar}
                onChange={handleChange}
              />
            </label>

            <label className="sn-field">
              Mật khẩu mới (bỏ trống nếu giữ nguyên)
              <div className="sn-input-wrap">
                <input
                  name="password"
                  type={showPw ? "text" : "password"}
                  placeholder="Tối thiểu 6 ký tự"
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="sn-eye-btn"
                  aria-label={showPw ? "Ẩn mật khẩu mới" : "Hiện mật khẩu mới"}
                  onClick={() => setShowPw((v) => !v)}
                >
                  {showPw ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </label>

            <div>
              <button type="submit" className="sn-btn sn-btn--primary" disabled={saving}>
                {saving ? "Đang lưu thay đổi..." : "Lưu thay đổi"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
