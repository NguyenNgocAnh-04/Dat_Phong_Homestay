import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { roomApi } from "../api/roomApi";
import { money } from "../utils/format";

export default function RoomDetail() {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    roomApi
      .getRoom(id)
      .then((res) => {
        if (alive) setRoom(res.data);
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

  if (loading) return <p className="center">Đang tải thông tin phòng...</p>;
  if (error) {
    return (
      <main className="page">
        <p className="banner err">{error}</p>
        <Link to="/">← Quay lại trang chủ</Link>
      </main>
    );
  }
  if (!room) return null;

  return (
    <main className="page">
      <div>
        <Link to="/">← Quay lại danh sách phòng</Link>
      </div>

      <div className="detail-layout">
        <section className="detail-card">
          {room.images?.length > 0 ? (
            <div className="detail-gallery">
              {room.images.map((url, idx) => (
                <img key={`${url}-${idx}`} src={url} alt={`${room.name} ${idx + 1}`} />
              ))}
            </div>
          ) : (
            <div className="detail-placeholder">Chưa có hình ảnh phòng</div>
          )}

          <div className="top" style={{ marginBottom: 12 }}>
            <div>
              <h1>{room.name}</h1>
              <p className="muted">
                {room.location}
                {room.address ? ` — ${room.address}` : ""}
              </p>
            </div>
            <span className={`tag ${room.status}`}>
              {room.status === "available" ? "Sẵn sàng" : "Tạm ngừng"}
            </span>
          </div>

          <p>
            <strong>Giá thuê:</strong> {money(room.price)} / đêm ·{" "}
            <strong>Sức chứa tối đa:</strong> {room.maxGuests} khách
          </p>

          {room.description && (
            <div style={{ marginTop: 14 }}>
              <h3>Mô tả chi tiết</h3>
              <p>{room.description}</p>
            </div>
          )}

          {room.amenities?.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <h3>Tiện nghi</h3>
              <div className="amenities-preview">
                {room.amenities.map((item) => (
                  <span className="chip" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {room.createBy && (
            <p className="muted" style={{ marginTop: 16 }}>
              Quản lý bởi: {room.createBy.fullName}
              {room.createBy.phone ? ` (${room.createBy.phone})` : ""}
            </p>
          )}
        </section>

        <aside className="detail-card">
          <h3>Đặt phòng</h3>
          <p className="muted">
            Chọn ngày nhận và trả phòng để đặt homestay trực tuyến.
          </p>
        </aside>
      </div>
    </main>
  );
}
