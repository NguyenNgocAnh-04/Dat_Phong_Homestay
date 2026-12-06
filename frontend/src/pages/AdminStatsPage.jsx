import { useEffect, useState } from "react";
import { bookingApi } from "../api/bookingApi";
import { BarChartIcon } from "../components/Icons";
import { TableSkeleton } from "../components/Skeleton";
import { formatVND } from "../utils/bookingFormat";

const formatInputDate = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

export default function AdminStatsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [groupBy, setGroupBy] = useState("day");
  const [data, setData] = useState({
    totalRevenue: 0,
    totalBookings: 0,
    series: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      setLoading(true);
      bookingApi
        .getStats({ from, to, groupBy })
        .then((res) => {
          if (alive && res.data) {
            setData({
              totalRevenue: res.data.totalRevenue || 0,
              totalBookings: res.data.totalBookings || 0,
              series: Array.isArray(res.data.series) ? res.data.series : [],
            });
            setError("");
          }
        })
        .catch((err) => {
          if (alive) setError(err.message);
        })
        .finally(() => {
          if (alive) setLoading(false);
        });
    });

    return () => {
      alive = false;
    };
  }, [from, to, groupBy]);

  const applyPreset = (daysBack) => {
    if (!daysBack) {
      setFrom("");
      setTo("");
      return;
    }
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - (daysBack - 1));
    setFrom(formatInputDate(start));
    setTo(formatInputDate(end));
  };

  const series = data.series || [];
  const totalRevenue = data.totalRevenue || 0;
  const totalBookings = data.totalBookings || 0;
  const maxRev = Math.max(...series.map((s) => s.revenue), 1);
  const avgPerBooking =
    totalBookings > 0 ? Math.round(totalRevenue / totalBookings) : 0;
  const peakRow = series.reduce(
    (best, row) => (!best || row.revenue > best.revenue ? row : best),
    null
  );

  return (
    <main className="bk-page">
      <header className="bk-header">
        <div>
          <h1 className="bk-title">Thống kê doanh thu</h1>
          <p className="bk-muted">
            Tổng hợp doanh thu từ các đơn đã xác nhận theo ngày hoặc tháng (múi giờ Việt Nam)
          </p>
        </div>

        <div className="bk-pill-tabs" role="tablist" aria-label="Nhóm thống kê">
          <button
            type="button"
            className={`bk-pill-tab ${groupBy === "day" ? "is-active" : ""}`}
            onClick={() => setGroupBy("day")}
          >
            Theo ngày
          </button>
          <button
            type="button"
            className={`bk-pill-tab ${groupBy === "month" ? "is-active" : ""}`}
            onClick={() => setGroupBy("month")}
          >
            Theo tháng
          </button>
        </div>
      </header>

      <section className="bk-card">
        <div className="bk-filters" style={{ justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <label className="bk-field" style={{ marginBottom: 0 }}>
              Từ ngày
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
              />
            </label>
            <label className="bk-field" style={{ marginBottom: 0 }}>
              Đến ngày
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
              />
            </label>
          </div>

          <div className="sn-chip-list">
            <button
              type="button"
              className="sn-chip"
              onClick={() => applyPreset(7)}
            >
              7 ngày qua
            </button>
            <button
              type="button"
              className="sn-chip"
              onClick={() => applyPreset(30)}
            >
              30 ngày qua
            </button>
            <button
              type="button"
              className={`sn-chip ${!from && !to ? "is-selected" : ""}`}
              onClick={() => applyPreset(0)}
            >
              Toàn thời gian
            </button>
          </div>
        </div>
      </section>

      {error && (
        <p className="bk-msg bk-msg--error" role="alert">
          {error}
        </p>
      )}

      <section className="sn-kpi-grid sn-kpi-grid--4">
        <div className="sn-kpi-card sn-kpi-card--emerald">
          <span>Tổng doanh thu (đã xác nhận)</span>
          <strong>{formatVND(totalRevenue)}</strong>
        </div>
        <div className="sn-kpi-card">
          <span>Số lượt đặt hoàn tất</span>
          <strong>{totalBookings} đơn</strong>
        </div>
        <div className="sn-kpi-card sn-kpi-card--orange">
          <span>Giá trị trung bình / đơn</span>
          <strong>{formatVND(avgPerBooking)}</strong>
        </div>
        <div className="sn-kpi-card">
          <span>Mốc cao nhất</span>
          <strong>{peakRow ? peakRow.period : "—"}</strong>
        </div>
      </section>

      {loading ? (
        <div className="bk-card">
          <TableSkeleton rows={4} cols={3} />
        </div>
      ) : series.length === 0 ? (
        <p className="bk-empty">
          Chưa có dữ liệu đơn đã xác nhận trong khoảng thời gian đã chọn.
        </p>
      ) : (
        <>
          <section className="bk-card">
            <div className="bk-chart-head">
              <h2
                className="bk-subtitle"
                style={{ margin: 0, display: "flex", alignItems: "center", gap: 8 }}
              >
                <BarChartIcon size={18} />
                Biểu đồ doanh thu trực quan
              </h2>
              <span className="bk-muted" style={{ fontSize: "0.84rem" }}>
                Di chuột vào từng cột để xem chi tiết
              </span>
            </div>
            <div className="bk-bars">
              {series.map((s) => (
                <div
                  key={s.period}
                  className="bk-bar-col"
                  title={`${s.period}: ${formatVND(s.revenue)} (${s.bookings} đơn)`}
                >
                  <span className="bk-bar-val">
                    {s.revenue >= 1000000
                      ? `${(s.revenue / 1000000).toFixed(1)}M`
                      : `${Math.round(s.revenue / 1000)}K`}
                  </span>
                  <div
                    className="bk-bar"
                    style={{ height: `${Math.max(8, (s.revenue / maxRev) * 165)}px` }}
                  />
                  <span>{s.period}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="bk-table-wrap">
            <table className="bk-table">
              <thead>
                <tr>
                  <th>Mốc thời gian</th>
                  <th>Số đơn đã xác nhận</th>
                  <th>Doanh thu</th>
                  <th>Tỷ trọng</th>
                </tr>
              </thead>
              <tbody>
                {series.map((s) => {
                  const share =
                    totalRevenue > 0
                      ? ((s.revenue / totalRevenue) * 100).toFixed(1)
                      : "0.0";
                  return (
                    <tr key={s.period}>
                      <td>
                        <strong>{s.period}</strong>
                      </td>
                      <td>{s.bookings} đơn</td>
                      <td>
                        <strong>{formatVND(s.revenue)}</strong>
                      </td>
                      <td>{share}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </>
      )}
    </main>
  );
}
