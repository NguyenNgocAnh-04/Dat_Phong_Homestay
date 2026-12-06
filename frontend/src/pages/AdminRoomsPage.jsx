import { useCallback, useEffect, useState } from "react";
import { roomApi } from "../api/roomApi";
import Pagination from "../components/Pagination";
import RoomForm from "../components/RoomForm";
import ConfirmModal from "../components/ConfirmModal";
import { TableSkeleton } from "../components/Skeleton";
import { SearchIcon } from "../components/Icons";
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
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await roomApi.getAdminRooms({
        ...applied,
        page,
        limit: LIMIT,
      });
      setData(res.data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [applied, page]);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (alive) {
        setLoading(true);
        load();
      }
    });
    return () => {
      alive = false;
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const setF = (k) => (e) =>
    setFilters((prev) => ({ ...prev, [k]: e.target.value }));

  const search = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied({ ...filters });
  };

  const reset = () => {
    setFilters(initialFilters);
    setApplied({ ...initialFilters });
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
      setLoading(true);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await roomApi.deleteRoom(toDelete._id);
      setToast("Đã xóa phòng thành công");
      setToDelete(null);
      if (data.rooms.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        setLoading(true);
        load();
      }
    } catch (err) {
      setError(err.message);
      setToDelete(null);
    } finally {
      setDeleting(false);
    }
  };

  const availableCount = data.rooms.filter((r) => r.status === "available").length;
  const unavailableCount = data.rooms.filter((r) => r.status !== "available").length;

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Quản lý phòng Homestay</h1>
          <p>{data.total} phòng đang quản lý trên hệ thống</p>
        </div>
        <button
          type="button"
          className="sn-btn sn-btn--primary"
          onClick={() => setEditing("new")}
        >
          + Thêm phòng mới
        </button>
      </header>

      <section className="sn-kpi-grid">
        <div className="sn-kpi-card">
          <span>Tổng phòng khớp điều kiện</span>
          <strong>{data.total}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--emerald">
          <span>Đang mở đặt (trang này)</span>
          <strong>{availableCount}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--orange">
          <span>Tạm ngừng (trang này)</span>
          <strong>{unavailableCount}</strong>
        </div>
      </section>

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
          <button className="sn-btn sn-btn--navy sn-btn--sm" type="submit">
            <SearchIcon size={15} />
            Lọc
          </button>
          <button className="sn-btn sn-btn--outline sn-btn--sm" type="button" onClick={reset}>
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
        {loading ? (
          <TableSkeleton rows={5} cols={6} />
        ) : (
          <table>
            <thead>
              <tr>
                <th>Phòng Homestay</th>
                <th>Khu vực</th>
                <th>Giá / đêm</th>
                <th>Khách tối đa</th>
                <th>Trạng thái</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.rooms.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty">
                    Chưa có phòng nào khớp. Hãy thêm phòng mới hoặc xóa bộ lọc.
                  </td>
                </tr>
              ) : (
                data.rooms.map((r) => (
                  <tr key={r._id}>
                    <td className="strong">
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        {r.images?.[0] ? (
                          <img
                            src={r.images[0]}
                            alt={r.name}
                            style={{
                              width: 46,
                              height: 34,
                              objectFit: "cover",
                              borderRadius: 7,
                              flexShrink: 0,
                            }}
                          />
                        ) : (
                          <span
                            style={{
                              width: 46,
                              height: 34,
                              borderRadius: 7,
                              background: "var(--sky-100)",
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <span>{r.name}</span>
                      </div>
                    </td>
                    <td>{r.location}</td>
                    <td>{money(r.price)}</td>
                    <td>{r.maxGuests} khách</td>
                    <td>
                      <span
                        className={`tag ${r.status === "available" ? "ok" : "off"}`}
                      >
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
        )}
      </div>

      <Pagination
        page={page}
        totalPages={data.totalPages}
        onChange={(nextPage) => setPage(nextPage)}
      />

      {editing && (
        <RoomForm
          room={editing === "new" ? null : editing}
          saving={saving}
          onSubmit={save}
          onCancel={() => setEditing(null)}
        />
      )}

      <ConfirmModal
        open={Boolean(toDelete)}
        title="Xóa phòng Homestay"
        message={
          toDelete
            ? `Phòng "${toDelete.name}" sẽ bị xóa khỏi hệ thống. Nếu phòng đang có đơn chưa kết thúc, hệ thống sẽ chặn để bảo toàn dữ liệu.`
            : ""
        }
        confirmLabel="Xóa phòng"
        busy={deleting}
        onConfirm={confirmDelete}
        onClose={() => setToDelete(null)}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
