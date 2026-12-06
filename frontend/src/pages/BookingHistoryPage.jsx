import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { bookingApi } from "../api/bookingApi";
import Pagination from "../components/Pagination";
import StatusBadge from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";
import { TableSkeleton } from "../components/Skeleton";
import { CalendarIcon, UsersIcon } from "../components/Icons";
import { STATUS_LABEL, formatDateTime, formatVND } from "../utils/bookingFormat";

const STATUS_TABS = [
  { value: "", label: "Tất cả" },
  ...Object.entries(STATUS_LABEL).map(([value, label]) => ({ value, label })),
];

export default function BookingHistoryPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({
    items: [],
    pagination: { page: 1, totalPages: 1, total: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      const res = await bookingApi.getAll({
        page,
        limit: 8,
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

  const confirmCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await bookingApi.updateStatus(cancelTarget._id, "cancelled");
      setCancelTarget(null);
      setToast("Đã hủy đơn đặt phòng");
      setLoading(true);
      load();
    } catch (err) {
      setError(err.message);
      setCancelTarget(null);
    } finally {
      setCancelling(false);
    }
  };

  const canCancel = (b) =>
    ["pending", "confirmed"].includes(b.status) &&
    new Date(b.checkIn) > new Date();

  return (
    <main className="bk-page">
      <header className="bk-header">
        <div>
          <h1 className="bk-title">Lịch sử đặt phòng</h1>
          <p className="bk-muted">
            Theo dõi trạng thái xử lý đơn và chủ động hủy trước thời điểm nhận phòng
          </p>
        </div>

        <div className="bk-pill-tabs" role="tablist" aria-label="Lọc theo trạng thái">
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

      {error && (
        <p className="bk-msg bk-msg--error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <div className="bk-card">
          <TableSkeleton rows={4} cols={5} />
        </div>
      ) : data.items.length === 0 ? (
        <div className="bk-empty">
          <p style={{ margin: "0 0 12px" }}>Bạn chưa có đơn đặt phòng nào trong mục này.</p>
          <Link to="/" className="bk-btn">
            Tìm Homestay ngay
          </Link>
        </div>
      ) : (
        <div className="bk-history-list">
          {data.items.map((b) => (
            <article key={b._id} className="bk-card bk-history-card">
              <div className="bk-history-card__main">
                {b.room?.images?.[0] ? (
                  <img
                    src={b.room.images[0]}
                    alt={b.room?.name || "Homestay"}
                    className="bk-thumb"
                  />
                ) : (
                  <div
                    className="bk-thumb"
                    style={{ background: "var(--sky-100)" }}
                  />
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    {b.room?._id ? (
                      <Link
                        to={`/rooms/${b.room._id}`}
                        style={{
                          textDecoration: "none",
                          color: "var(--navy-900)",
                          fontWeight: 700,
                          fontSize: "1.03rem",
                        }}
                      >
                        {b.room.name}
                      </Link>
                    ) : (
                      <strong style={{ color: "var(--navy-900)" }}>Phòng đã bị xóa</strong>
                    )}
                    <StatusBadge status={b.status} />
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 14,
                      fontSize: "0.86rem",
                      color: "var(--muted)",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <CalendarIcon size={14} />
                      {formatDateTime(b.checkIn)} → {formatDateTime(b.checkOut)}
                    </span>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                      <UsersIcon size={14} />
                      {b.nights} đêm · {b.guests} khách
                    </span>
                  </div>

                  <span style={{ fontSize: "0.8rem", color: "var(--muted)" }}>
                    Đặt lúc: {formatDateTime(b.createdAt)}
                    {b.note ? ` · Ghi chú: ${b.note}` : ""}
                  </span>
                </div>
              </div>

              <div className="bk-history-card__side">
                <strong style={{ fontSize: "1.14rem", color: "var(--navy-900)" }}>
                  {formatVND(b.totalPrice)}
                </strong>
                {canCancel(b) && (
                  <button
                    type="button"
                    className="bk-btn bk-btn--danger bk-btn--sm"
                    onClick={() => setCancelTarget(b)}
                  >
                    Hủy đơn
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Pagination
        page={data.pagination.page}
        totalPages={data.pagination.totalPages}
        onChange={(nextPage) => setPage(nextPage)}
      />

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Hủy đơn đặt phòng"
        message={
          cancelTarget
            ? `Bạn chắc chắn muốn hủy đơn đặt phòng "${
                cancelTarget.room?.name || "Homestay"
              }"? Khung giờ sau khi hủy sẽ được mở lại trên hệ thống.`
            : ""
        }
        confirmLabel="Xác nhận hủy đơn"
        busy={cancelling}
        onConfirm={confirmCancel}
        onClose={() => setCancelTarget(null)}
      />

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
