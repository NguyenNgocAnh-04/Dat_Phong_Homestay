export function RoomCardSkeleton({ count = 6 }) {
  return (
    <div className="sn-room-grid" aria-busy="true" aria-label="Đang tải danh sách phòng">
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="sn-skeleton-card">
          <div className="sn-skeleton sn-skeleton--img" />
          <div className="sn-skeleton-card__body">
            <div className="sn-skeleton sn-skeleton--title" />
            <div className="sn-skeleton sn-skeleton--line" />
            <div className="sn-skeleton sn-skeleton--line short" />
            <div className="sn-skeleton sn-skeleton--btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 5 }) {
  return (
    <div className="sn-table-skeleton" aria-busy="true">
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="sn-table-skeleton__row">
          {Array.from({ length: cols }, (_, c) => (
            <div key={c} className="sn-skeleton sn-skeleton--cell" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="sn-page-wrap" aria-busy="true">
      <div className="sn-skeleton sn-skeleton--title" style={{ width: "42%", marginBottom: 18 }} />
      <div className="sn-skeleton sn-skeleton--gallery" />
      <div className="sn-detail-cols" style={{ marginTop: 24 }}>
        <div>
          <div className="sn-skeleton sn-skeleton--line" />
          <div className="sn-skeleton sn-skeleton--line" />
          <div className="sn-skeleton sn-skeleton--line short" />
        </div>
        <div className="sn-skeleton sn-skeleton--box" />
      </div>
    </div>
  );
}
