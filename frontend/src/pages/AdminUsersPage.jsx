import { useCallback, useEffect, useState } from "react";
import { userApi } from "../api/userApi";
import { useAuth } from "../context/AuthContext";
import Pagination from "../components/Pagination";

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

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await userApi.getUsers({
        page,
        limit: 10,
        keyword: appliedKeyword || undefined,
        role: roleFilter || undefined,
      });
      setData(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, appliedKeyword, roleFilter]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setAppliedKeyword(keyword);
  };

  const handleDelete = async (target) => {
    if (!window.confirm(`Xác nhận xóa tài khoản "${target.fullName}" (${target.email})?`)) {
      return;
    }
    try {
      await userApi.deleteUser(target._id);
      setToast("Đã xóa người dùng");
      if (data.users.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        load();
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <main className="page">
      <header className="top">
        <div>
          <h1>Quản lý người dùng</h1>
          <p>{data.total} tài khoản trên hệ thống</p>
        </div>
      </header>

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
          <button className="primary" type="submit">
            Lọc
          </button>
          <button
            className="ghost"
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
        <table>
          <thead>
            <tr>
              <th>Họ tên</th>
              <th>Email</th>
              <th>Số điện thoại</th>
              <th>Vai trò</th>
              <th>Ngày tạo</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="empty">
                  Đang tải danh sách người dùng...
                </td>
              </tr>
            ) : data.users.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty">
                  Không có người dùng nào phù hợp.
                </td>
              </tr>
            ) : (
              data.users.map((u) => (
                <tr key={u._id}>
                  <td className="strong">{u.fullName}</td>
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
                        onClick={() => handleDelete(u)}
                      >
                        Xóa
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
