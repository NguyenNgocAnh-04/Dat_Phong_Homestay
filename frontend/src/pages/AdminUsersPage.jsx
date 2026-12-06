import { useCallback, useEffect, useState } from "react";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";
import Pagination from "../components/Pagination";
import ConfirmModal from "../components/ConfirmModal";
import { TableSkeleton } from "../components/Skeleton";
import { SearchIcon } from "../components/Icons";

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [keyword, setKeyword] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ users: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await userApi.getUsers({
        page,
        limit: 10,
        keyword: appliedKeyword || undefined,
        role: roleFilter || undefined,
      });
      setData(res.data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, appliedKeyword, roleFilter]);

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

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedKeyword(keyword);
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      await userApi.deleteUser(confirmTarget._id);
      setToast("Đã xóa tài khoản người dùng");
      setConfirmTarget(null);
      if (data.users.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        setLoading(true);
        load();
      }
    } catch (err) {
      setError(err.message);
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const adminOnPage = data.users.filter((u) => u.role === "admin").length;
  const userOnPage = data.users.filter((u) => u.role === "user").length;

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Quản lý người dùng</h1>
          <p>{data.total} tài khoản đang đăng ký trên hệ thống</p>
        </div>
      </header>

      <section className="sn-kpi-grid">
        <div className="sn-kpi-card">
          <span>Tổng tài khoản khớp bộ lọc</span>
          <strong>{data.total}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--emerald">
          <span>Khách hàng (trang hiện tại)</span>
          <strong>{userOnPage}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--orange">
          <span>Quản trị viên (trang hiện tại)</span>
          <strong>{adminOnPage}</strong>
        </div>
      </section>

      <form className="filters" onSubmit={handleSearch}>
        <label>
          Tìm kiếm
          <input
            placeholder="Tên, email hoặc số điện thoại"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </label>
        <label>
          Vai trò
          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Tất cả</option>
            <option value="user">Khách hàng (user)</option>
            <option value="admin">Quản trị viên (admin)</option>
          </select>
        </label>
        <div className="search-actions">
          <button className="sn-btn sn-btn--navy sn-btn--sm" type="submit">
            <SearchIcon size={15} />
            Lọc
          </button>
          <button
            className="sn-btn sn-btn--outline sn-btn--sm"
            type="button"
            onClick={() => {
              setKeyword("");
              setAppliedKeyword("");
              setRoleFilter("");
              setPage(1);
            }}
          >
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
                <th>Thành viên</th>
                <th>Email</th>
                <th>Số điện thoại</th>
                <th>Vai trò</th>
                <th>Ngày tạo</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.users.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty">
                    Không có người dùng nào phù hợp.
                  </td>
                </tr>
              ) : (
                data.users.map((u) => {
                  const initials = (u.fullName || "U")
                    .trim()
                    .split(/\s+/)
                    .slice(-2)
                    .map((p) => p[0])
                    .join("")
                    .toUpperCase();
                  return (
                    <tr key={u._id}>
                      <td className="strong">
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span className="sn-avatar-sm">
                            {u.avatar ? <img src={u.avatar} alt={u.fullName} /> : initials}
                          </span>
                          <span>{u.fullName}</span>
                        </div>
                      </td>
                      <td>{u.email}</td>
                      <td>{u.phone}</td>
                      <td>
                        <span className={`tag ${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "—"}
                      </td>
                      <td className="ops">
                        {String(u._id) !== String(currentUser?._id) && (
                          <button
                            type="button"
                            className="link danger"
                            onClick={() => setConfirmTarget(u)}
                          >
                            Xóa
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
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

      <ConfirmModal
        open={Boolean(confirmTarget)}
        title="Xóa tài khoản người dùng"
        message={
          confirmTarget
            ? `Xác nhận xóa tài khoản "${confirmTarget.fullName}" (${confirmTarget.email})? Thao tác này không thể hoàn tác.`
            : ""
        }
        confirmLabel="Xác nhận xóa"
        busy={deleting}
        onConfirm={confirmDelete}
        onClose={() => setConfirmTarget(null)}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
