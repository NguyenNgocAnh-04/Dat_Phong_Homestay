import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { roomApi } from "../api/roomApi";
import BookingForm from "../components/BookingForm";
import { DetailSkeleton } from "../components/Skeleton";
import useWishlistStore from "../store/useWishlistStore";
import {
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  ImageIcon,
  MapPinIcon,
  ShieldCheckIcon,
  UsersIcon,
  XIcon,
} from "../components/Icons";
import { money } from "../utils/format";

const formatShortRange = (start, end) => {
  const fmt = (d) =>
    new Date(d).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  return `${fmt(start)} → ${fmt(end)}`;
};

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [bookedDates, setBookedDates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lightboxIdx, setLightboxIdx] = useState(-1);
  const [toast, setToast] = useState("");

  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggle);
  const liked = wishlistItems.some((item) => item._id === id);

  useEffect(() => {
    let alive = true;
    Promise.all([
      roomApi.getRoom(id),
      roomApi.getBookedDates(id).catch(() => ({ data: [] })),
    ])
      .then(([roomRes, datesRes]) => {
        if (!alive) return;
        setRoom(roomRes.data);
        setBookedDates(Array.isArray(datesRes.data) ? datesRes.data : []);
        setError("");
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [id]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

  if (loading) return <DetailSkeleton />;
  if (error) {
    return (
      <main className="page">
        <p className="banner err">{error}</p>
        <Link to="/" className="sn-btn sn-btn--outline sn-btn--sm">
          ← Quay lại danh sách phòng
        </Link>
      </main>
    );
  }
  if (!room) return null;

  const images = room.images || [];
  const heroImage = images[0];
  const sideImages = images.slice(1, 5);

  const handleToggleWishlist = () => {
    const added = toggleWishlist(room);
    setToast(added ? "Đã thêm vào danh sách yêu thích" : "Đã bỏ khỏi danh sách yêu thích");
  };

  return (
    <main className="sn-page-wrap">
      <nav className="sn-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Trang chủ</Link>
        <span>/</span>
        <Link to={`/?location=${encodeURIComponent(room.location || "")}#explore`}>
          {room.location}
        </Link>
        <span>/</span>
        <span>{room.name}</span>
      </nav>

      <div className="sn-detail-head">
        <div>
          <h1
            style={{
              margin: "0 0 6px",
              fontFamily: "var(--font-serif)",
              color: "var(--navy-900)",
              fontSize: "clamp(1.5rem, 2.6vw, 2.05rem)",
            }}
          >
            {room.name}
          </h1>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 14,
              color: "var(--muted)",
              fontSize: "0.93rem",
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <MapPinIcon size={16} />
              {room.location}
              {room.address ? ` — ${room.address}` : ""}
            </span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
              <UsersIcon size={16} />
              Tối đa {room.maxGuests} khách
            </span>
            <span
              className={`sn-status-pill ${
                room.status === "available" ? "sn-status-pill--ok" : "sn-status-pill--off"
              }`}
            >
              {room.status === "available" ? "Sẵn sàng đón khách" : "Tạm ngừng nhận khách"}
            </span>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="sn-btn sn-btn--outline sn-btn--sm"
            onClick={handleToggleWishlist}
          >
            <HeartIcon size={16} filled={liked} />
            {liked ? "Đã yêu thích" : "Lưu phòng"}
          </button>
          <div style={{ textAlign: "right" }}>
            <strong style={{ fontSize: "1.35rem", color: "var(--navy-900)" }}>
              {money(room.price)}
            </strong>
            <span style={{ color: "var(--muted)", fontSize: "0.85rem" }}> / đêm</span>
          </div>
        </div>
      </div>

      {images.length > 0 ? (
        <section className="sn-bento">
          <div
            className="sn-bento__hero"
            onClick={() => setLightboxIdx(0)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter") setLightboxIdx(0);
            }}
          >
            <img src={heroImage} alt={room.name} />
          </div>

          {sideImages.length > 0 && (
            <div className="sn-bento__side">
              {sideImages.map((url, idx) => (
                <div
                  key={`${url}-${idx}`}
                  className="sn-bento__item"
                  onClick={() => setLightboxIdx(idx + 1)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") setLightboxIdx(idx + 1);
                  }}
                >
                  <img src={url} alt={`${room.name} ${idx + 2}`} />
                </div>
              ))}
            </div>
          )}

          <button
            type="button"
            className="sn-bento__more"
            onClick={() => setLightboxIdx(0)}
          >
            <ImageIcon size={16} />
            Xem tất cả {images.length} ảnh
          </button>
        </section>
      ) : (
        <div className="empty-box" style={{ marginBottom: 24 }}>
          Homestay đang cập nhật thêm hình ảnh thực tế
        </div>
      )}

      <div className="sn-detail-cols">
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <section className="sn-panel">
            <h3>Giới thiệu Homestay</h3>
            <p style={{ margin: 0, color: "var(--ink)", lineHeight: 1.7 }}>
              {room.description ||
                "Không gian nghỉ dưỡng thoáng mát, sạch sẽ, đầy đủ tiện nghi cơ bản và thuận tiện di chuyển tới các điểm tham quan địa phương."}
            </p>
          </section>

          {room.amenities?.length > 0 && (
            <section className="sn-panel">
              <h3>Tiện nghi nổi bật</h3>
              <div className="sn-amenity-grid">
                {room.amenities.map((item) => (
                  <div className="sn-amenity-tile" key={item}>
                    <CheckCircleIcon size={16} />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="sn-panel">
            <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <CalendarIcon size={19} />
              Tình trạng lịch đặt sắp tới
            </h3>
            {bookedDates.length === 0 ? (
              <p style={{ margin: 0, color: "var(--emerald-700)", fontWeight: 600 }}>
                Phòng đang hoàn toàn trống lịch trong thời gian tới — bạn có thể chọn bất kỳ
                khung ngày phù hợp.
              </p>
            ) : (
              <>
                <p style={{ margin: "0 0 12px", color: "var(--muted)", fontSize: "0.88rem" }}>
                  Các khung thời gian sau đã có khách giữ chỗ hoặc chờ duyệt:
                </p>
                <div className="sn-booked-list">
                  {bookedDates.map((slot, idx) => (
                    <span key={idx} className="sn-booked-pill">
                      {formatShortRange(slot.checkIn, slot.checkOut)} (
                      {slot.status === "confirmed" ? "Đã xác nhận" : "Chờ duyệt"})
                    </span>
                  ))}
                </div>
              </>
            )}
          </section>

          <section className="sn-panel">
            <h3>Quy chuẩn nhận &amp; trả phòng</h3>
            <div className="sn-check-list">
              <div className="sn-check-item">
                <ClockIcon size={17} />
                <span>
                  Giờ nhận phòng tiêu chuẩn từ <strong>14:00</strong> · Trả phòng trước{" "}
                  <strong>12:00</strong> hôm sau.
                </span>
              </div>
              <div className="sn-check-item">
                <ShieldCheckIcon size={17} />
                <span>
                  Hệ thống khóa phòng tự động theo thời gian thực đảm bảo không trùng lịch.
                </span>
              </div>
              {room.createBy && (
                <div className="sn-check-item">
                  <UsersIcon size={17} />
                  <span>
                    Quản lý trực tiếp: <strong>{room.createBy.fullName}</strong>
                    {room.createBy.phone ? ` (${room.createBy.phone})` : ""}
                  </span>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="sn-sticky-col">
          <BookingForm room={room} bookedDates={bookedDates} />
        </aside>
      </div>

      {lightboxIdx >= 0 && images.length > 0 && (
        <div
          className="sn-lightbox"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(-1)}
        >
          <button
            type="button"
            className="sn-modal__close"
            onClick={() => setLightboxIdx(-1)}
            aria-label="Đóng trình xem ảnh"
          >
            <XIcon size={18} />
          </button>
          <img
            src={images[lightboxIdx]}
            alt={`${room.name} ${lightboxIdx + 1}`}
            className="sn-lightbox__img"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="sn-lightbox__bar" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="sn-btn sn-btn--outline sn-btn--sm"
              onClick={() =>
                setLightboxIdx((i) => (i - 1 + images.length) % images.length)
              }
            >
              Ảnh trước
            </button>
            <span>
              {lightboxIdx + 1} / {images.length}
            </span>
            <button
              type="button"
              className="sn-btn sn-btn--outline sn-btn--sm"
              onClick={() => setLightboxIdx((i) => (i + 1) % images.length)}
            >
              Ảnh sau
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
