import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { roomApi } from "../api/roomApi";
import Pagination from "../components/Pagination";
import { addDays, money, todayStr } from "../utils/format";

const LIMIT = 9;
const initialFilters = {
  location: "",
  checkIn: "",
  checkOut: "",
  guests: "",
  keyword: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

export default function Home() {
  const [filters, setFilters] = useState(initialFilters);
  const [applied, setApplied] = useState(initialFilters);
  const [areas, setAreas] = useState([]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rooms: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  useEffect(() => {
    roomApi
      .getAreas()
      .then((res) => setAreas(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");

    roomApi
      .getRooms({ ...applied, status: "available", page, limit: LIMIT })
      .then((res) => {
        if (alive) setData(res.data);
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });

    return () => {
      alive = false;
    };
  }, [applied, page]);

  const set = (k) => (e) =>
    setFilters((prev) => ({ ...prev, [k]: e.target.value }));

  const setCheckIn = (e) => {
    const v = e.target.value;
    setFilters((prev) => ({
      ...prev,
      checkIn: v,
      checkOut:
        prev.checkOut && prev.checkOut > v
          ? prev.checkOut
          : v
            ? addDays(v, 1)
            : "",
    }));
  };

  const search = (e) => {
    e.preventDefault();
    if (Boolean(filters.checkIn) !== Boolean(filters.checkOut)) {
      return setFormError("Hãy chọn đủ cả ngày nhận và ngày trả phòng");
    }
    if (filters.checkIn && filters.checkOut <= filters.checkIn) {
      return setFormError("Ngày trả phòng phải sau ngày nhận phòng");
    }
    setFormError("");
    setPage(1);
    setApplied(filters);
  };

  const reset = () => {
    setFilters(initialFilters);
    setApplied(initialFilters);
    setPage(1);
    setFormError("");
  };

  const detailQuery = new URLSearchParams(
    Object.entries({
      checkIn: applied.checkIn,
      checkOut: applied.checkOut,
      guests: applied.guests,
    }).filter(([, v]) => v)
  ).toString();

  return (
    <main className="page">
      <section className="hero">
        <h1>Tìm homestay theo ngày và khu vực</h1>
        <p>Chọn điểm đến và ngày lưu trú để xem các phòng sẵn sàng phục vụ.</p>
      </section>

      <form className="filters" onSubmit={search}>
        <label>
          Khu vực
          <select value={filters.location} onChange={set("location")}>
            <option value="">Tất cả khu vực</option>
            {areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </label>

        <label>
          Nhận phòng
          <input
            type="date"
            min={todayStr()}
            value={filters.checkIn}
            onChange={setCheckIn}
          />
        </label>

        <label>
          Trả phòng
          <input
            type="date"
            min={filters.checkIn ? addDays(filters.checkIn, 1) : todayStr()}
            value={filters.checkOut}
            onChange={set("checkOut")}
          />
        </label>

        <label>
          Số khách
          <input
            type="number"
            min="1"
            placeholder="Bất kỳ"
            value={filters.guests}
            onChange={set("guests")}
          />
        </label>

        <label>
          Tên / địa chỉ
          <input
            placeholder="Tìm theo tên phòng"
            value={filters.keyword}
            onChange={set("keyword")}
          />
        </label>

        <label>
          Giá từ
          <input
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice}
            onChange={set("minPrice")}
          />
        </label>

        <label>
          Giá đến
          <input
            type="number"
            min="0"
            placeholder="Không giới hạn"
            value={filters.maxPrice}
            onChange={set("maxPrice")}
          />
        </label>

        <label>
          Sắp xếp
          <select value={filters.sort} onChange={set("sort")}>
            <option value="newest">Mới nhất</option>
            <option value="priceAsc">Giá tăng dần</option>
            <option value="priceDesc">Giá giảm dần</option>
            <option value="name">Tên A-Z</option>
          </select>
        </label>

        <div className="search-actions">
          <button className="primary" type="submit">
            Tìm phòng
          </button>
          <button className="ghost" type="button" onClick={reset}>
            Xóa lọc
          </button>
        </div>
      </form>

      {formError && <p className="banner err">{formError}</p>}
      {error && <p className="banner err">{error}</p>}
      {!loading && !error && (
        <p className="muted">{data.total} phòng phù hợp</p>
      )}

      {loading ? (
        <p className="center">Đang tải danh sách phòng...</p>
      ) : data.rooms.length === 0 ? (
        <p className="center">
          Không có phòng nào còn trống theo điều kiện này. Thử đổi ngày hoặc khu vực.
        </p>
      ) : (
        <div className="grid">
          {data.rooms.map((r) => (
            <Link
              to={`/rooms/${r._id}${detailQuery ? `?${detailQuery}` : ""}`}
              className="card"
              key={r._id}
            >
              <div
                className="thumb"
                style={
                  r.images?.[0]
                    ? { backgroundImage: `url(${r.images[0]})` }
                    : undefined
                }
              />
              <div className="body">
                <h3>{r.name}</h3>
                <p className="muted">
                  {r.location} · tối đa {r.maxGuests} khách
                </p>
                {r.amenities?.length > 0 && (
                  <div className="amenities-preview">
                    {r.amenities.slice(0, 3).map((item) => (
                      <span className="chip" key={item}>
                        {item}
                      </span>
                    ))}
                  </div>
                )}
                <p className="price">
                  {money(r.price)}
                  <span> / đêm</span>
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Pagination page={page} totalPages={data.totalPages} onChange={setPage} />
    </main>
  );
}
