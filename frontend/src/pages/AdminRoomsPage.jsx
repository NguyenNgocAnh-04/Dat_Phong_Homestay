import { useCallback, useEffect, useState } from "react";
import { roomApi } from "../api/roomApi";
import Pagination from "../components/Pagination";
import RoomForm from "../components/RoomForm";
import { money } from "../utils/format";

const LIMIT = 8;
const initialFilters = {
  keyword: "",
  minPrice: "",
  maxPrice: "",
  guests: "",
  status: "",
  sort: "newest",
};

export default function AdminRoomsPage() {
  const [filters, setFilters] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rooms: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await roomApi.getAdminRooms({
        ...applied,
        page,
        limit: LIMIT,
      });
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const setF = (k) => (e) =>
    setFilters((prev) => ({ ...prev, [k]: e.target.value }));

  const search = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const reset = () => {
    setFilters(initialFilters);
    setApplied(initialFilters);
    setPage(1);
  };

  const save = async (body) => {
    setSaving(true);
    setError("");
    try {
      if (editing === "new") {
        await roomApi.createRoom(body);
        setToast("Đã thêm phòng mới");
      } else {
        await roomApi.updateRoom(editing._id, body);
        setToast("Đã cập nhật phòng");
      }
      setEditing(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    try {
      await roomApi.deleteRoom(toDelete._id);
      setToast("Đã xóa phòng");
      setToDelete(null);
      if (data.rooms.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        load();
      }
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    }
  };

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Quản lý phòng Homestay</h1>
          <p>{data.total} phòng trên hệ thống</p>
        </div>
        <button
          type="button"
          className="primary"
          onClick={() => setEditing("new")}
        >
          Thêm phòng
        </button>
      </header>

      <form className="filters" onSubmit={search}>
        <label>
          Từ khóa
          <input
            placeholder="Tên phòng, khu vực, địa chỉ"
            value={filters.keyword}
            onChange={setF("keyword")}
          />
        </label>
        <label>
          Giá từ
          <input
            type="number"
            placeholder="0"
            value={filters.minPrice}
            onChange={setF("minPrice")}
          />
        </label>
        <label>
          Giá đến
          <input
            type="number"
            placeholder="Không giới hạn"
            value={filters.maxPrice}
            onChange={setF("maxPrice")}
          />
        </label>
        <label>
          Khách tối thiểu
          <input
            type="number"
            placeholder="1"
            value={filters.guests}
            onChange={setF("guests")}
          />
        </label>
        <label>
          Trạng thái
          <select value={filters.status} onChange={setF("status")}>
            <option value="">Mọi trạng thái</option>
            <option value="available">Sẵn sàng</option>
            <option value="unavailable">Tạm ngừng</option>
          </select>
        </label>
        <label>
          Sắp xếp
          <select value={filters.sort} onChange={setF("sort")}>
            <option value="newest">Mới nhất</option>
            <option value="priceAsc">Giá tăng dần</option>
            <option value="priceDesc">Giá giảm dần</option>
            <option value="name">Tên A-Z</option>
          </select>
        </label>
        <div className="search-actions">
          <button className="primary" type="submit">
            Lọc
          </button>
          <button className="ghost" type="button" onClick={reset}>
            Xóa lọc
          </button>
        </div>
      </form>

      {error && (
        <p className="banner err" role="alert">
          {error}
        </p>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tên phòng</th>
              <th>Khu vực</th>
              <th>Giá / đêm</th>
              <th>Khách tối đa</th>
              <th>Trạng thái</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty">
                  Đang tải...
                </td>
              </tr>
            ) : data.rooms.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty">
                  Chưa có phòng nào khớp. Hãy thêm phòng mới hoặc xóa bộ lọc.
                </td>
              </tr>
            ) : (
              data.rooms.map((r) => (
                <tr key={r._id}>
                  <td className="strong">{r.name}</td>
                  <td>{r.location}</td>
                  <td>{money(r.price)}</td>
                  <td>{r.maxGuests} khách</td>
                  <td>
                    <span className={`tag ${r.status}`}>
                      {r.status === "available" ? "Sẵn sàng" : "Tạm ngừng"}
                    </span>
                  </td>
                  <td className="ops">
                    <button
                      type="button"
                      className="link"
                      onClick={() => setEditing(r)}
                    >
                      Sửa
                    </button>
                    <button
                      type="button"
                      className="link danger"
                      onClick={() => setToDelete(r)}
                    >
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />

      {editing && (
        <RoomForm
          room={editing === "new" ? null : editing}
          saving={saving}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {toDelete && (
        <div className="overlay" onClick={() => setToDelete(null)}>
          <div className="modal small" onClick={(e) => e.stopPropagation()}>
            <h2>Xóa phòng?</h2>
            <p>“{toDelete.name}” sẽ bị xóa vĩnh viễn.</p>
            <div className="actions">
              <button
                type="button"
                className="ghost"
                onClick={() => setToDelete(null)}
              >
                Giữ lại
              </button>
              <button
                type="button"
                className="danger-btn"
                onClick={confirmDelete}
              >
                Xóa phòng
              </button>
            </div>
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
