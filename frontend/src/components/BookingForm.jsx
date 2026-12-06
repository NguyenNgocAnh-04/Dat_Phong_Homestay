import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { bookingApi } from "../api/bookingApi";
import { useAuth } from "../context/AuthContext";
import useCartStore from "../store/useCartStore";
import AuthPromptModal from "./AuthPromptModal";
import { CartIcon, CheckCircleIcon, SparklesIcon } from "./Icons";
import { calcNights, formatVND, nowLocalInput, toISO } from "../utils/bookingFormat";

const NOTE_CHIPS = [
  "Nhận phòng sau 18:00",
  "Cần thêm gối & chăn",
  "Gia đình có trẻ nhỏ",
  "Hỗ trợ gửi xe máy/ô tô",
];

const buildDefaultDates = (searchParams) => {
  const qIn = searchParams.get("checkIn");
  const qOut = searchParams.get("checkOut");
  if (qIn && qOut && qOut > qIn) {
    return {
      checkIn: qIn.includes("T") ? qIn : `${qIn}T14:00`,
      checkOut: qOut.includes("T") ? qOut : `${qOut}T12:00`,
    };
  }
  const now = new Date();
  const inDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 14, 0, 0);
  const outDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 12, 0, 0);
  const fmt = (d) => {
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
      d.getHours()
    )}:${pad(d.getMinutes())}`;
  };
  return { checkIn: fmt(inDate), checkOut: fmt(outDate) };
};

export default function BookingForm({ room, bookedDates = [] }) {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const addItem = useCartStore((s) => s.addItem);

  const [initialRange] = useState(() => buildDefaultDates(searchParams));
  const [checkIn, setCheckIn] = useState(initialRange.checkIn);
  const [checkOut, setCheckOut] = useState(initialRange.checkOut);
  const [guests, setGuests] = useState(() => {
    const g = Number(searchParams.get("guests") || 1);
    return g >= 1 ? Math.min(g, room?.maxGuests || 10) : 1;
  });
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  const nights = calcNights(checkIn, checkOut);
  const total = nights * (room?.price || 0);
  const unavailable = room?.status && room.status !== "available";

  const hasLocalConflict = useMemo(() => {
    if (!checkIn || !checkOut || bookedDates.length === 0) return false;
    const inMs = new Date(toISO(checkIn)).getTime();
    const outMs = new Date(toISO(checkOut)).getTime();
    if (!Number.isFinite(inMs) || !Number.isFinite(outMs)) return false;
    return bookedDates.some((slot) => {
      const sIn = new Date(slot.checkIn).getTime();
      const sOut = new Date(slot.checkOut).getTime();
      return sIn < outMs && sOut > inMs;
    });
  }, [bookedDates, checkIn, checkOut]);

  const toggleNoteChip = (chip) => {
    const parts = note
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const exists = parts.includes(chip);
    const next = exists ? parts.filter((s) => s !== chip) : [...parts, chip];
    setNote(next.join(", "));
  };

  const validate = () => {
    if (unavailable) return "Phòng hiện tạm ngừng nhận khách.";
    if (!checkIn || !checkOut) return "Vui lòng chọn ngày nhận và trả phòng.";
    if (nights < 1) return "Ngày trả phòng phải sau ngày nhận phòng.";
    if (guests < 1 || guests > (room?.maxGuests || 1)) {
      return `Số khách từ 1 đến ${room?.maxGuests}.`;
    }
    return "";
  };

  const handleBookNow = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    try {
      setSubmitting(true);
      await bookingApi.create({
        room: room._id,
        checkIn: toISO(checkIn),
        checkOut: toISO(checkOut),
        guests: Number(guests),
        note: note.trim(),
      });
      setSuccess("Đặt phòng thành công! Trạng thái đơn: Chờ duyệt.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddToCart = () => {
    setError("");
    setSuccess("");

    const msg = validate();
    if (msg) {
      setError(msg);
      return;
    }

    const result = addItem({
      room: room._id,
      roomName: room.name,
      roomImage: room.images?.[0],
      pricePerNight: room.price,
      maxGuests: room.maxGuests,
      checkIn: toISO(checkIn),
      checkOut: toISO(checkOut),
      guests: Number(guests),
      nights,
      totalPrice: total,
      note: note.trim(),
    });

    if (!result.ok) {
      setError(result.message);
      return;
    }
    setSuccess("Đã thêm phòng vào giỏ đặt! Bạn có thể tiếp tục chọn phòng hoặc thanh toán.");
  };

  return (
    <>
      <form className="bk-card bk-booking-card" onSubmit={handleBookNow}>
        <div className="bk-booking-card__head">
          <div>
            <h3 style={{ margin: 0, color: "var(--navy-900)" }}>Đặt phòng nhanh</h3>
            <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
              Tối đa {room?.maxGuests || 1} khách
            </span>
          </div>
          <div className="bk-booking-card__price">
            <strong>{formatVND(room?.price)}</strong>
            <span> / đêm</span>
          </div>
        </div>

        <div className="bk-grid-2">
          <label className="bk-field">
            Nhận phòng
            <input
              type="datetime-local"
              value={checkIn}
              min={nowLocalInput()}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />
          </label>
          <label className="bk-field">
            Trả phòng
            <input
              type="datetime-local"
              value={checkOut}
              min={checkIn || nowLocalInput()}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="bk-field">
          Số khách lưu trú
          <div className="bk-stepper">
            <button
              type="button"
              disabled={guests <= 1}
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              aria-label="Giảm số khách"
            >
              −
            </button>
            <span>
              {guests} / {room?.maxGuests || 1} khách
            </span>
            <button
              type="button"
              disabled={guests >= (room?.maxGuests || 1)}
              onClick={() => setGuests((g) => Math.min(room?.maxGuests || 1, g + 1))}
              aria-label="Tăng số khách"
            >
              +
            </button>
          </div>
        </label>

        <div>
          <span
            style={{
              display: "block",
              fontSize: "0.82rem",
              fontWeight: 600,
              color: "var(--muted)",
              marginBottom: 6,
            }}
          >
            Yêu cầu nhanh (tuỳ chọn)
          </span>
          <div className="bk-note-chips">
            {NOTE_CHIPS.map((chip) => {
              const active = note.includes(chip);
              return (
                <button
                  key={chip}
                  type="button"
                  className={`bk-note-chip ${active ? "is-active" : ""}`}
                  onClick={() => toggleNoteChip(chip)}
                >
                  + {chip}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bk-field">
          <label htmlFor="booking-note" style={{ color: "var(--muted)" }}>
            Ghi chú cho chủ nhà
          </label>
          <textarea
            id="booking-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ví dụ: Check-in trễ lúc 19:00, cần chuẩn bị thêm khăn..."
          />
        </div>

        {nights > 0 && (
          <div className="bk-breakdown">
            <div className="bk-breakdown__row">
              <span>
                {formatVND(room?.price)} × {nights} đêm
              </span>
              <span>{formatVND(total)}</span>
            </div>
            <div className="bk-breakdown__row">
              <span>Phí dịch vụ đặt phòng</span>
              <span>0 ₫</span>
            </div>
            <div className="bk-breakdown__total">
              <span>Tổng thanh toán dự kiến</span>
              <span>{formatVND(total)}</span>
            </div>
          </div>
        )}

        {hasLocalConflict && (
          <p className="bk-msg bk-msg--warn" role="status">
            Khung thời gian vừa chọn có thể trùng với một lịch đã giữ trước đó. Vui lòng kiểm
            tra danh sách lịch đã đặt hoặc đổi ngày khác.
          </p>
        )}

        {error && (
          <p className="bk-msg bk-msg--error" role="alert">
            {error}
          </p>
        )}

        {success && (
          <div className="bk-msg bk-msg--success" role="status">
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 8 }}>
              <CheckCircleIcon size={16} />
              <span>{success}</span>
            </div>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Link to="/cart" className="bk-btn bk-btn--sm bk-btn--ghost">
                Đi tới giỏ đặt
              </Link>
              <Link to="/bookings" className="bk-btn bk-btn--sm">
                Xem lịch sử đơn
              </Link>
            </div>
          </div>
        )}

        <div className="bk-actions">
          <button
            type="submit"
            className="bk-btn bk-btn--orange"
            disabled={submitting || unavailable}
          >
            <SparklesIcon size={16} />
            {submitting ? "Đang gửi..." : "Đặt ngay"}
          </button>
          <button
            type="button"
            className="bk-btn"
            disabled={submitting || unavailable}
            onClick={handleAddToCart}
          >
            <CartIcon size={16} />
            Thêm vào giỏ
          </button>
        </div>
      </form>

      <AuthPromptModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        message="Bạn cần đăng nhập để gửi yêu cầu giữ phòng trực tiếp. Hoặc bạn có thể nhấn 'Thêm vào giỏ' để lưu tạm lựa chọn!"
      />
    </>
  );
}
