import { useCallback, useEffect, useState } from "react";
import { bookingApi } from "../api/bookingApi";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import { TableSkeleton } from "../components/Skeleton";
import { STATUS_LABEL, formatDateTime, formatVND } from "../utils/bookingFormat";

const ACTIONS = {
  pending: [
    { to: "confirmed", label: "Duyệt", className: "bk-btn bk-btn--sm", tone: "emerald" },
    { to: "cancelled", label: "Từ chối", className: "bk-btn bk-btn--danger bk-btn--sm", tone: "danger" },
  ],
  confirmed: [
    { to: "cancelled", label: "Hủy", className: "bk-btn bk-btn--danger bk-btn--sm", tone: "danger" },
  ],
  cancelled: [],
};

const STATUS_TABS = [
  { value: "", label: "Tất cả" },
  ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })),
];

export default function AdminBookingsPage() {
  const [status, setStatus] = useState("pending");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    items: [],
    pagination: { page: 1, totalPages: 1, total: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [busyAction, setBusyAction] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await bookingApi.getAll({
        page,
        limit: 10,
        status: status || undefined,
      });
      setData(res.data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [page, status]);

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

  const confirmChange = async () => {
    if (!pendingAction) return;
    setBusyAction(true);
    try {
      await bookingApi.updateStatus(pendingAction.booking._id, pendingAction.to);
      setToast(`Đã ${pendingAction.label.toLowerCase()} đơn đặt phòng`);
      setPendingAction(null);
      setLoading(true);
      load();
    } catch (err) {
      setError(err.message);
      setPendingAction(null);
    } finally {
      setBusyAction(false);
    }
  };

  const customerName = (u) => u?.fullName || u?.email || "—";

  const confirmedCount = data.items.filter((b) => b.status === "confirmed").length;
  const pendingCount = data.items.filter((b) => b.status === "pending").length;

  return (
    <main className="bk-page">
      <header className="bk-header">
        <div>
          <h1 className="bk-title">Quản lý đơn đặt phòng</h1>
          <p className="bk-muted">
            {data.pagination.total} đơn khớp bộ lọc · Kiểm tra trùng lịch tự động khi duyệt
          </p>
        </div>

        <div className="bk-pill-tabs" role="tablist" aria-label="Bộ lọc trạng thái đơn">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value || "all"}
              type="button"
              role="tab"
              aria-selected={status === tab.value}
              className={`bk-pill-tab ${status === tab.value ? "is-active" : ""}`}
              onClick={() => {
                setStatus(tab.value);
                setPage(1);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <section className="sn-kpi-grid">
        <div className="sn-kpi-card">
          <span>Tổng đơn đang lọc</span>
          <strong>{data.pagination.total}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--orange">
          <span>Chờ duyệt (trang này)</span>
          <strong>{pendingCount}</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--emerald">
          <span>Đã xác nhận (trang này)</span>
          <strong>{confirmedCount}</strong>
        </div>
      </section>

      {error && (
        <p className="bk-msg bk-msg--error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="bk-card">
          <TableSkeleton rows={5} cols={7} />
        </div>
      ) : data.items.length === 0 ? (
        <p className="bk-empty">Không có đơn đặt phòng nào ở trạng thái này.</p>
      ) : (
        <div className="bk-table-wrap">
          <table className="bk-table">
            <thead>
              <tr>
                <th>Người đặt</th>
                <th>Phòng</th>
                <th>Nhận phòng</th>
                <th>Trả phòng</th>
                <th>Khách</th>
                <th>Tổng tiền</th>
                <th>Trạng thái</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((b) => (
                <tr key={b._id}>
                  <td>
                    <strong style={{ color: "var(--navy-900)" }}>
                      {customerName(b.user)}
                    </strong>
                    {b.user?.phone && (
                      <div style={{ fontSize: "0.78rem", color: "var(--muted)" }}>
                        {b.user.phone}
                      </div>
                    )}
                  </td>
                  <td>{b.room?.name || "Phòng đã bị xóa"}</td>
                  <td>{formatDateTime(b.checkIn)}</td>
                  <td>{formatDateTime(b.checkOut)}</td>
                  <td>{b.guests}</td>
                  <td>
                    <strong>{formatVND(b.totalPrice)}</strong>
                  </td>
                  <td>
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="bk-row-actions">
                    {(ACTIONS[b.status] || []).map((a) => (
                      <button
                        type="button"
                        key={a.to}
                        className={a.className}
                        onClick={() =>
                          setPendingAction({
                            booking: b,
                            to: a.to,
                            label: a.label,
                            tone: a.tone,
                          })
                        }
                      >
                        {a.label}
                      </button>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={data.pagination.page}
        totalPages={data.pagination.totalPages}
        onChange={(nextPage) => setPage(nextPage)}
      />

      <ConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction ? `${pendingAction.label} đơn đặt phòng` : ""}
        message={
          pendingAction
            ? `Xác nhận ${pendingAction.label.toLowerCase()} đơn của khách "${customerName(
                pendingAction.booking.user
              )}" tại phòng "${pendingAction.booking.room?.name || "Homestay"}"?`
            : ""
        }
        confirmLabel={pendingAction?.label || "Xác nhận"}
        tone={pendingAction?.tone || "emerald"}
        busy={busyAction}
        onConfirm={confirmChange}
        onClose={() => setPendingAction(null)}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
