import { useState } from "react";
import { Link } from "react-router-dom";
import { bookingApi } from "../api/bookingApi";
import { useAuth } from "../context/AuthContext";
import useCartStore from "../store/useCartStore";
import AuthPromptModal from "../components/AuthPromptModal";
import { CheckCircleIcon, SparklesIcon } from "../components/Icons";
import { formatDateTime, formatVND } from "../utils/bookingFormat";

export default function CartPage() {
  const { user } = useAuth();
  const items = useCartStore((s) => s.items);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const total = useCartStore((s) => s.getTotal());

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  const submitOne = async (item) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setError("");
    setSuccess("");
    try {
      setBusy(true);
      await bookingApi.create({
        room: item.room,
        checkIn: item.checkIn,
        checkOut: item.checkOut,
        guests: item.guests,
        note: item.note,
      });
      removeItem(item.id);
      setSuccess(`Đã gửi yêu cầu đặt phòng "${item.roomName}".`);
    } catch (err) {
      setError(`${item.roomName}: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const submitAll = async () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    setError("");
    setSuccess("");
    setBusy(true);
    let okCount = 0;
    const failed = [];

    for (const item of [...items]) {
      try {
        await bookingApi.create({
          room: item.room,
          checkIn: item.checkIn,
          checkOut: item.checkOut,
          guests: item.guests,
          note: item.note,
        });
        removeItem(item.id);
        okCount += 1;
      } catch (err) {
        failed.push(`${item.roomName}: ${err.message}`);
      }
    }

    setBusy(false);
    if (okCount > 0) setSuccess(`Đã tạo thành công ${okCount} đơn đặt phòng.`);
    if (failed.length > 0) setError(failed.join(" | "));
  };

  const totalNights = items.reduce((sum, item) => sum + (item.nights || 1), 0);

  return (
    <main className="bk-page">
      <header className="bk-header">
        <div>
          <h1 className="bk-title">Giỏ đặt phòng</h1>
          <p className="bk-muted">
            Quản lý các phòng đang chọn và gửi nhiều yêu cầu đặt phòng cùng lúc
          </p>
        </div>
        <Link to="/" className="sn-btn sn-btn--outline sn-btn--sm">
          + Chọn thêm Homestay
        </Link>
      </header>

      {error && (
        <p className="bk-msg bk-msg--error" role="alert">
          {error}
        </p>
      )}
      {success && (
        <div className="bk-msg bk-msg--success" role="status">
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <CheckCircleIcon size={17} />
            <span>{success}</span>
            <Link to="/bookings" style={{ marginLeft: "auto", fontWeight: 700 }}>
              Xem lịch sử đơn →
            </Link>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bk-empty">
          <p style={{ margin: "0 0 14px", fontSize: "1rem" }}>
            Giỏ đặt phòng của bạn đang trống.
          </p>
          <Link className="bk-btn" to="/">
            Khám phá Homestay ngay
          </Link>
        </div>
      ) : (
        <div className="bk-split-layout">
          <ul className="bk-cart-list">
            {items.map((item) => (
              <li key={item.id} className="bk-card bk-cart-item">
                {item.roomImage && (
                  <img
                    className="bk-thumb"
                    src={item.roomImage}
                    alt={item.roomName}
                  />
                )}
                <div className="bk-cart-info">
                  <Link
                    to={`/rooms/${item.room}`}
                    style={{ textDecoration: "none", color: "var(--navy-900)" }}
                  >
                    <strong>{item.roomName}</strong>
                  </Link>
                  <span style={{ fontSize: "0.86rem", color: "var(--muted)" }}>
                    {formatDateTime(item.checkIn)} → {formatDateTime(item.checkOut)}
                  </span>
                  <span style={{ fontSize: "0.84rem", color: "var(--ink)" }}>
                    {item.nights} đêm · {item.guests} khách
                  </span>
                  {item.note && (
                    <span className="bk-muted" style={{ fontSize: "0.82rem" }}>
                      Ghi chú: {item.note}
                    </span>
                  )}
                </div>
                <div className="bk-cart-side">
                  <strong style={{ color: "var(--navy-900)", fontSize: "1.05rem" }}>
                    {formatVND(item.totalPrice)}
                  </strong>
                  <div className="bk-row-actions">
                    <button
                      type="button"
                      className="bk-btn bk-btn--sm"
                      disabled={busy}
                      onClick={() => submitOne(item)}
                    >
                      Đặt đơn này
                    </button>
                    <button
                      type="button"
                      className="bk-btn bk-btn--danger bk-btn--sm"
                      disabled={busy}
                      onClick={() => removeItem(item.id)}
                    >
                      Xóa
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <aside className="bk-card bk-booking-card sn-sticky-col">
            <h3 style={{ margin: "0 0 12px", color: "var(--navy-900)" }}>
              Tóm tắt giỏ đặt
            </h3>
            <div className="bk-breakdown">
              <div className="bk-breakdown__row">
                <span>Số lượng phòng</span>
                <strong>{items.length} phòng</strong>
              </div>
              <div className="bk-breakdown__row">
                <span>Tổng số đêm</span>
                <strong>{totalNights} đêm</strong>
              </div>
              <div className="bk-breakdown__total">
                <span>Tổng tiền tạm tính</span>
                <span>{formatVND(total)}</span>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                className="bk-btn bk-btn--orange"
                disabled={busy}
                onClick={submitAll}
              >
                <SparklesIcon size={16} />
                {busy ? "Đang gửi đơn..." : `Đặt tất cả (${items.length} phòng)`}
              </button>
              <button
                type="button"
                className="bk-btn bk-btn--ghost"
                disabled={busy}
                onClick={clear}
              >
                Xóa toàn bộ giỏ
              </button>
            </div>
          </aside>
        </div>
      )}

      <AuthPromptModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        message="Đăng nhập để hệ thống xác thực danh tính và gửi các đơn trong giỏ đặt phòng của bạn."
      />
    </main>
  );
}
