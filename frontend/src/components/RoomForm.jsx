import { useState } from "react";
import { XIcon } from "./Icons";

const empty = {
  name: "",
  description: "",
  price: "",
  maxGuests: "",
  location: "",
  address: "",
  amenities: "",
  images: "",
  status: "available",
};

const AMENITY_PRESETS = [
  "Wi-Fi",
  "Điều hòa",
  "Bếp",
  "Ban công",
  "BBQ",
  "Bãi đỗ xe",
  "Máy giặt",
  "View núi",
];

export default function RoomForm({ room, onSubmit, onCancel, saving }) {
  const [f, setF] = useState(
    room
      ? {
          ...empty,
          ...room,
          amenities: (room.amenities || []).join(", "),
          images: (room.images || []).join(", "),
        }
      : empty
  );
  const [errors, setErrors] = useState({});

  const set = (k) => (e) => setF((prev) => ({ ...prev, [k]: e.target.value }));

  const toList = (str) =>
    String(str)
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

  const activeAmenities = toList(f.amenities);
  const previewImages = toList(f.images);

  const toggleAmenity = (label) => {
    const exists = activeAmenities.some(
      (item) => item.toLowerCase() === label.toLowerCase()
    );
    const next = exists
      ? activeAmenities.filter((item) => item.toLowerCase() !== label.toLowerCase())
      : [...activeAmenities, label];
    setF((prev) => ({ ...prev, amenities: next.join(", ") }));
  };

  const validate = () => {
    const er = {};
    if (f.name.trim().length < 2) er.name = "Nhập tên phòng (tối thiểu 2 ký tự)";
    if (!(Number(f.price) > 0)) er.price = "Giá phòng phải lớn hơn 0";
    if (!Number.isInteger(Number(f.maxGuests)) || Number(f.maxGuests) < 1) {
      er.maxGuests = "Số khách tối đa phải là số nguyên từ 1";
    }
    if (f.location.trim().length < 2) {
      er.location = "Nhập khu vực (ví dụ: Đà Lạt)";
    }
    setErrors(er);
    return Object.keys(er).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSubmit({
      name: f.name.trim(),
      description: f.description.trim(),
      price: Number(f.price),
      maxGuests: Number(f.maxGuests),
      location: f.location.trim(),
      address: f.address.trim(),
      amenities: toList(f.amenities),
      images: toList(f.images),
      status: f.status,
    });
  };

  return (
    <div className="modal-bg" role="dialog" aria-modal="true" onClick={onCancel}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        noValidate
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0 }}>{room ? "Sửa thông tin phòng" : "Thêm phòng mới"}</h2>
          <button
            type="button"
            className="sn-modal__close"
            style={{ position: "static" }}
            onClick={onCancel}
            aria-label="Đóng biểu mẫu"
          >
            <XIcon size={17} />
          </button>
        </div>

        <div className="room-form">
          <label>
            Tên phòng
            <input value={f.name} onChange={set("name")} autoFocus />
            {errors.name && <small className="error">{errors.name}</small>}
          </label>

          <div className="row">
            <label>
              Giá / đêm (VND)
              <input type="number" min="1" value={f.price} onChange={set("price")} />
              {errors.price && <small className="error">{errors.price}</small>}
            </label>
            <label>
              Số khách tối đa
              <input
                type="number"
                min="1"
                value={f.maxGuests}
                onChange={set("maxGuests")}
              />
              {errors.maxGuests && <small className="error">{errors.maxGuests}</small>}
            </label>
            <label>
              Trạng thái
              <select value={f.status} onChange={set("status")}>
                <option value="available">Sẵn sàng</option>
                <option value="unavailable">Tạm ngừng</option>
              </select>
            </label>
          </div>

          <div className="bk-grid-2">
            <label>
              Khu vực
              <input
                value={f.location}
                onChange={set("location")}
                placeholder="Đà Lạt"
              />
              {errors.location && <small className="error">{errors.location}</small>}
            </label>
            <label>
              Địa chỉ chi tiết
              <input
                value={f.address}
                onChange={set("address")}
                placeholder="Số nhà, đường..."
              />
            </label>
          </div>

          <label>
            Mô tả phòng
            <textarea rows="3" value={f.description} onChange={set("description")} />
          </label>

          <div>
            <span
              style={{
                display: "block",
                fontSize: "0.84rem",
                fontWeight: 600,
                color: "var(--muted)",
                marginBottom: 6,
              }}
            >
              Chọn nhanh tiện nghi
            </span>
            <div className="sn-chip-list" style={{ marginBottom: 8 }}>
              {AMENITY_PRESETS.map((item) => {
                const picked = activeAmenities.some(
                  (a) => a.toLowerCase() === item.toLowerCase()
                );
                return (
                  <button
                    key={item}
                    type="button"
                    className={`sn-chip ${picked ? "is-selected" : ""}`}
                    onClick={() => toggleAmenity(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
            <label>
              Danh sách tiện nghi (cách nhau bằng dấu phẩy)
              <input
                value={f.amenities}
                onChange={set("amenities")}
                placeholder="Wi-Fi, Điều hòa, Bếp, Ban công"
              />
            </label>
          </div>

          <label>
            Link ảnh (cách nhau bằng dấu phẩy)
            <input
              value={f.images}
              onChange={set("images")}
              placeholder="https://..., https://..."
            />
          </label>

          {previewImages.length > 0 && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {previewImages.slice(0, 4).map((url, idx) => (
                <img
                  key={`${url}-${idx}`}
                  src={url}
                  alt={`Xem trước ${idx + 1}`}
                  style={{
                    width: 72,
                    height: 52,
                    objectFit: "cover",
                    borderRadius: 8,
                    border: "1px solid var(--line)",
                  }}
                />
              ))}
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="sn-btn sn-btn--outline sn-btn--sm" onClick={onCancel}>
              Hủy
            </button>
            <button type="submit" className="sn-btn sn-btn--primary sn-btn--sm" disabled={saving}>
              {saving ? "Đang lưu..." : "Lưu thông tin phòng"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
