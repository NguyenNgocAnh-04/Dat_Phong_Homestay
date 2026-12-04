import { useState } from "react";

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
    const toList = (str) =>
      String(str)
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);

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
    <div className="overlay" onClick={onCancel}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        noValidate
      >
        <h2>{room ? "Sửa thông tin phòng" : "Thêm phòng mới"}</h2>

        <label>
          Tên phòng
          <input value={f.name} onChange={set("name")} autoFocus />
          {errors.name && <small className="err">{errors.name}</small>}
        </label>

        <div className="row">
          <label>
            Giá / đêm (VND)
            <input type="number" min="1" value={f.price} onChange={set("price")} />
            {errors.price && <small className="err">{errors.price}</small>}
          </label>
          <label>
            Số khách tối đa
            <input
              type="number"
              min="1"
              value={f.maxGuests}
              onChange={set("maxGuests")}
            />
            {errors.maxGuests && <small className="err">{errors.maxGuests}</small>}
          </label>
        </div>

        <div className="row">
          <label>
            Khu vực
            <input
              value={f.location}
              onChange={set("location")}
              placeholder="Đà Lạt"
            />
            {errors.location && <small className="err">{errors.location}</small>}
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
          Mô tả
          <textarea rows="3" value={f.description} onChange={set("description")} />
        </label>

        <label>
          Tiện nghi (cách nhau bằng dấu phẩy)
          <input
            value={f.amenities}
            onChange={set("amenities")}
            placeholder="Wifi, Điều hòa, Bếp, Ban công"
          />
        </label>

        <label>
          Link ảnh (cách nhau bằng dấu phẩy)
          <input
            value={f.images}
            onChange={set("images")}
            placeholder="https://..., https://..."
          />
        </label>

        <label>
          Trạng thái
          <select value={f.status} onChange={set("status")}>
            <option value="available">Sẵn sàng (available)</option>
            <option value="unavailable">Tạm ngừng (unavailable)</option>
          </select>
        </label>

        <div className="actions">
          <button type="button" className="ghost" onClick={onCancel}>
            Hủy
          </button>
          <button type="submit" className="primary" disabled={saving}>
            {saving ? "Đang lưu..." : "Lưu phòng"}
          </button>
        </div>
      </form>
    </div>
  );
}
