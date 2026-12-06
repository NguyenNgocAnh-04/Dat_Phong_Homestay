import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { roomApi } from "../api/roomApi";
import Pagination from "../components/Pagination";
import { RoomCardSkeleton } from "../components/Skeleton";
import useWishlistStore from "../store/useWishlistStore";
import { useReveal } from "../utils/useReveal";
import { addDays, money, todayStr } from "../utils/format";
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckCircleIcon,
  ClockIcon,
  HeartIcon,
  MapPinIcon,
  SearchIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UsersIcon,
} from "../components/Icons";

const LIMIT = 9;
const AMENITY_CHIPS = [
  "Wi-Fi",
  "Điều hòa",
  "Bếp",
  "Ban công",
  "BBQ",
  "View núi",
];
const FALLBACK_HERO_IMG =
  "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80";
const FALLBACK_SUB_IMG =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80";

const HERO_WORDS = ["Chốn", "Nghỉ", "Bình", "Yên", "Cho", "Mọi", "Chuyến", "Đi"];

const createInitialFilters = (locationParam = "") => ({
  location: locationParam,
  checkIn: "",
  checkOut: "",
  guests: "",
  keyword: "",
  minPrice: "",
  maxPrice: "",
  amenities: "",
  sort: "newest",
});

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialLocation = searchParams.get("location") || "";
  const urlWishlist = searchParams.get("wishlist") === "1";

  const [filters, setFilters] = useState(() => createInitialFilters(initialLocation));
  const [applied, setApplied] = useState(() => createInitialFilters(initialLocation));
  const [areas, setAreas] = useState([]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ rooms: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [viewMode, setViewMode] = useState(urlWishlist ? "wishlist" : "all");
  const [toast, setToast] = useState("");
  const checkInRef = useRef(null);

  const wishlistItems = useWishlistStore((s) => s.items);
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  useReveal(`${data.rooms.length}-${viewMode}`);

  useEffect(() => {
    roomApi
      .getAreas()
      .then((res) => setAreas(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const locParam = searchParams.get("location") || "";
    const wishParam = searchParams.get("wishlist") === "1";
    Promise.resolve().then(() => {
      if (wishParam) {
        setViewMode("wishlist");
      } else if (locParam) {
        setViewMode("all");
        setFilters((prev) => ({ ...prev, location: locParam }));
        setApplied((prev) => ({ ...prev, location: locParam }));
        setPage(1);
      }
    });
  }, [searchParams]);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (!alive) return;
      setLoading(true);
      roomApi
        .getRooms({ ...applied, status: "available", page, limit: LIMIT })
        .then((res) => {
          if (alive) {
            setData(res.data);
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
  }, [applied, page]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2400);
    return () => clearTimeout(t);
  }, [toast]);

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

  const selectedAmenities = useMemo(
    () =>
      filters.amenities
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean),
    [filters.amenities]
  );

  const toggleAmenityChip = (chip) => {
    const exists = selectedAmenities.some(
      (item) => item.toLowerCase() === chip.toLowerCase()
    );
    const nextList = exists
      ? selectedAmenities.filter((item) => item.toLowerCase() !== chip.toLowerCase())
      : [...selectedAmenities, chip];
    const nextAmenities = nextList.join(", ");
    const nextFilters = { ...filters, amenities: nextAmenities };
    setFilters(nextFilters);
    setViewMode("all");
    setPage(1);
    setApplied(nextFilters);
  };

  const applySearch = (e) => {
    e.preventDefault();
    if (Boolean(filters.checkIn) !== Boolean(filters.checkOut)) {
      return setFormError("Hãy chọn đủ cả ngày nhận và ngày trả phòng");
    }
    if (filters.checkIn && filters.checkOut <= filters.checkIn) {
      return setFormError("Ngày trả phòng phải sau ngày nhận phòng");
    }
    setFormError("");
    setViewMode("all");
    setPage(1);
    setApplied({ ...filters });
    const el = document.getElementById("explore");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const reset = () => {
    const base = createInitialFilters("");
    setFilters(base);
    setApplied({ ...base });
    setViewMode("all");
    setPage(1);
    setFormError("");
    if (searchParams.toString()) {
      setSearchParams({});
    }
  };

  const quickFilterLocation = (loc) => {
    const nextLoc = applied.location === loc ? "" : loc;
    const next = { ...filters, location: nextLoc };
    setFilters(next);
    setApplied(next);
    setViewMode("all");
    setPage(1);
    const el = document.getElementById("explore");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const detailQuery = new URLSearchParams(
    Object.entries({
      checkIn: applied.checkIn,
      checkOut: applied.checkOut,
      guests: applied.guests,
    }).filter(([, v]) => v)
  ).toString();

  const displayedRooms = viewMode === "wishlist" ? wishlistItems : data.rooms;
  const spotlightRoom = data.rooms[0];
  const secondaryRoom = data.rooms[1];
  const featuredAreas =
    areas.length > 0
      ? areas.slice(0, 4)
      : ["Đà Lạt, Lâm Đồng", "Sa Pa, Lào Cai", "Hội An, Quảng Nam", "Ba Vì, Hà Nội"];

  const handleToggleHeart = (e, room) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist(room);
    setToast(added ? `Đã lưu "${room.name}" vào yêu thích` : `Đã bỏ lưu "${room.name}"`);
  };

  return (
    <main>
      <section className="sn-hero">
        <div className="sn-shell sn-hero__grid">
          <div>
            <span className="sn-hero__eyebrow">
              <SparklesIcon size={15} />
              StayNest Boutique Homestay • Chọn lọc bản địa
            </span>
            <h1 className="sn-hero__title">
              {HERO_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="sn-hero__word"
                  style={{ animationDelay: `${idx * 65}ms` }}
                >
                  {word}
                </span>
              ))}
            </h1>
            <p className="sn-hero__lead">
              Khám phá không gian nghỉ dưỡng ấm cúng giữa thiên nhiên và phố cổ. Kiểm tra lịch
              trống theo thời gian thực và gộp nhiều phòng gọn nhẹ trong giỏ đặt.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 24 }}>
              <a href="#explore" className="sn-btn sn-btn--primary">
                Khám phá Homestay
                <ArrowRightIcon size={17} />
              </a>
              <Link to="/cart" className="sn-btn sn-btn--hero-ghost">
                Xem giỏ đặt phòng
              </Link>
            </div>
            <div className="sn-hero__stats-inline">
              <div className="sn-hero-stat">
                <strong>{data.total || 6}+</strong>
                <span>Homestay chọn lọc</span>
              </div>
              <div className="sn-hero-stat">
                <strong>{areas.length || 5}+</strong>
                <span>Điểm đến du lịch</span>
              </div>
              <div className="sn-hero-stat">
                <strong>14:00 – 12:00</strong>
                <span>Giờ nhận &amp; trả chuẩn</span>
              </div>
            </div>
          </div>

          <div className="sn-collage">
            <div className="sn-collage__main">
              <img
                src={spotlightRoom?.images?.[0] || FALLBACK_HERO_IMG}
                alt={spotlightRoom?.name || "Homestay nghỉ dưỡng nổi bật"}
              />
            </div>

            <div className="sn-collage__side">
              <div className="sn-collage__sub">
                <img
                  src={secondaryRoom?.images?.[0] || FALLBACK_SUB_IMG}
                  alt={secondaryRoom?.name || "Không gian homestay thư giãn"}
                />
              </div>

              <Link
                to={spotlightRoom ? `/rooms/${spotlightRoom._id}` : "/#explore"}
                className="sn-collage__spot"
              >
                <small>
                  <MapPinIcon size={12} />
                  {spotlightRoom?.location || "Gợi ý hôm nay"}
                </small>
                <strong>{spotlightRoom?.name || "Góc nghỉ dưỡng cuối tuần"}</strong>
                <span>{spotlightRoom ? `${money(spotlightRoom.price)} / đêm` : "850.000 ₫ / đêm"}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="sn-dock-wrap">
        <div className="sn-shell">
          <form className="sn-search-dock" onSubmit={applySearch}>
            <label className="sn-field">
              Điểm đến
              <select value={filters.location} onChange={set("location")}>
                <option value="">Tất cả điểm đến</option>
                {areas.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </label>

            <label className="sn-field">
              Nhận phòng
              <input
                ref={checkInRef}
                type="date"
                min={todayStr()}
                value={filters.checkIn}
                onChange={setCheckIn}
              />
            </label>

            <label className="sn-field">
              Trả phòng
              <input
                type="date"
                min={filters.checkIn ? addDays(filters.checkIn, 1) : todayStr()}
                value={filters.checkOut}
                onChange={set("checkOut")}
              />
            </label>

            <label className="sn-field">
              Số khách
              <input
                type="number"
                min="1"
                placeholder="Bất kỳ"
                value={filters.guests}
                onChange={set("guests")}
              />
            </label>

            <button type="submit" className="sn-btn sn-btn--primary">
              <SearchIcon size={16} />
              Tìm phòng
            </button>
          </form>
        </div>
      </div>

      <section className="sn-dest-band" data-reveal="">
        <div className="sn-shell">
          <div className="sn-dest-grid">
            {featuredAreas.map((area) => {
              const active = applied.location === area;
              return (
                <button
                  key={area}
                  type="button"
                  className={`sn-dest-card ${active ? "is-active" : ""}`}
                  onClick={() => quickFilterLocation(area)}
                >
                  <div className="sn-dest-card__icon">
                    <MapPinIcon size={19} />
                  </div>
                  <div>
                    <strong>{area}</strong>
                    <span>{active ? "Đang lọc khu vực này" : "Xem Homestay còn trống"}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section id="explore" className="sn-section">
        <div className="sn-shell">
          <div className="sn-section-head" data-reveal="">
            <div>
              <span className="sn-eyebrow">Bộ sưu tập phòng</span>
              <h2>Homestay sẵn sàng đón bạn</h2>
              <p>
                {viewMode === "wishlist"
                  ? `${wishlistItems.length} phòng trong danh sách yêu thích của bạn`
                  : `${data.total} phòng khả dụng theo điều kiện lọc`}
              </p>
            </div>

            <div className="sn-view-tabs">
              <button
                type="button"
                className={`sn-view-tab ${viewMode === "all" ? "is-active" : ""}`}
                onClick={() => setViewMode("all")}
              >
                Tất cả phòng
              </button>
              <button
                type="button"
                className={`sn-view-tab ${viewMode === "wishlist" ? "is-active" : ""}`}
                onClick={() => setViewMode("wishlist")}
              >
                <HeartIcon size={15} filled={viewMode === "wishlist"} />
                Đã lưu ({wishlistItems.length})
              </button>
            </div>
          </div>

          {formError && <p className="banner err">{formError}</p>}
          {error && <p className="banner err">{error}</p>}

          <div className="sn-explore-layout">
            <aside className="sn-filter-sidebar">
              <div className="sn-filter-sidebar__head">
                <h3>Bộ lọc chi tiết</h3>
                <button
                  type="button"
                  className="sn-btn sn-btn--outline sn-btn--sm"
                  onClick={reset}
                >
                  Xóa lọc
                </button>
              </div>

              <form onSubmit={applySearch} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <label className="sn-field">
                  Từ khóa tên / địa chỉ
                  <input
                    placeholder="Ví dụ: Gác Mái, Villa..."
                    value={filters.keyword}
                    onChange={set("keyword")}
                  />
                </label>

                <div className="sn-price-row">
                  <label className="sn-field">
                    Giá từ
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={filters.minPrice}
                      onChange={set("minPrice")}
                    />
                  </label>
                  <label className="sn-field">
                    Giá đến
                    <input
                      type="number"
                      min="0"
                      placeholder="Tối đa"
                      value={filters.maxPrice}
                      onChange={set("maxPrice")}
                    />
                  </label>
                </div>

                <label className="sn-field">
                  Sắp xếp kết quả
                  <select value={filters.sort} onChange={set("sort")}>
                    <option value="newest">Mới nhất</option>
                    <option value="priceAsc">Giá thấp đến cao</option>
                    <option value="priceDesc">Giá cao đến thấp</option>
                    <option value="name">Tên A-Z</option>
                  </select>
                </label>

                <div>
                  <span
                    style={{
                      display: "block",
                      fontSize: "0.78rem",
                      fontWeight: 700,
                      color: "var(--muted)",
                      marginBottom: 7,
                    }}
                  >
                    Tiện nghi mong muốn
                  </span>
                  <div className="sn-chip-list">
                    {AMENITY_CHIPS.map((chip) => {
                      const active = selectedAmenities.some(
                        (item) => item.toLowerCase() === chip.toLowerCase()
                      );
                      return (
                        <button
                          key={chip}
                          type="button"
                          className={`sn-chip ${active ? "is-selected" : ""}`}
                          onClick={() => toggleAmenityChip(chip)}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button type="submit" className="sn-btn sn-btn--navy sn-btn--sm">
                  Áp dụng bộ lọc
                </button>
              </form>
            </aside>

            <div>
              {viewMode === "all" && loading ? (
                <RoomCardSkeleton count={4} />
              ) : displayedRooms.length === 0 ? (
                <div className="empty-box">
                  <p style={{ margin: "0 0 12px" }}>
                    {viewMode === "wishlist"
                      ? "Bạn chưa lưu Homestay nào vào danh sách yêu thích."
                      : "Không tìm thấy phòng phù hợp với điều kiện lọc hiện tại."}
                  </p>
                  <button type="button" className="sn-btn sn-btn--outline sn-btn--sm" onClick={reset}>
                    {viewMode === "wishlist" ? "Xem tất cả phòng" : "Đặt lại bộ lọc"}
                  </button>
                </div>
              ) : (
                <div className="sn-room-grid">
                  {displayedRooms.map((r) => {
                    const liked = wishlistItems.some((item) => item._id === r._id);
                    return (
                      <article className="sn-room-card" key={r._id}>
                        <div className="sn-room-card__thumb">
                          <Link to={`/rooms/${r._id}${detailQuery ? `?${detailQuery}` : ""}`}>
                            <img
                              src={r.images?.[0] || FALLBACK_HERO_IMG}
                              alt={r.name}
                            />
                          </Link>
                          <div className="sn-room-card__shade" />
                          <span className="sn-room-card__loc">
                            <MapPinIcon size={13} />
                            {r.location}
                          </span>
                          <button
                            type="button"
                            className={`sn-heart-btn ${liked ? "is-liked" : ""}`}
                            aria-label={liked ? "Bỏ yêu thích" : "Lưu vào yêu thích"}
                            onClick={(e) => handleToggleHeart(e, r)}
                          >
                            <HeartIcon size={17} filled={liked} />
                          </button>
                        </div>

                        <div className="sn-room-card__body">
                          <div className="sn-room-card__top">
                            <h3 className="sn-room-card__title">{r.name}</h3>
                            <span className="sn-status-pill sn-status-pill--ok">Sẵn sàng</span>
                          </div>

                          <div className="sn-room-card__meta">
                            <span>
                              <UsersIcon size={14} />
                              Tối đa {r.maxGuests} khách
                            </span>
                          </div>

                          {r.amenities?.length > 0 && (
                            <div className="sn-room-card__tags">
                              {r.amenities.slice(0, 3).map((item) => (
                                <span className="sn-tag-mini" key={item}>
                                  {item}
                                </span>
                              ))}
                              {r.amenities.length > 3 && (
                                <span className="sn-tag-mini">+{r.amenities.length - 3}</span>
                              )}
                            </div>
                          )}

                          <div className="sn-room-card__foot">
                            <div className="sn-price">
                              <strong>{money(r.price)}</strong>
                              <span>/ đêm</span>
                            </div>
                            <Link
                              to={`/rooms/${r._id}${detailQuery ? `?${detailQuery}` : ""}`}
                              className="sn-btn sn-btn--navy sn-btn--sm"
                            >
                              Xem &amp; Đặt phòng
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}

              {viewMode === "all" && (
                <Pagination
                  page={page}
                  totalPages={data.totalPages}
                  onChange={(nextPage) => {
                    setPage(nextPage);
                    const el = document.getElementById("explore");
                    if (el) el.scrollIntoView({ behavior: "smooth" });
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="guide" className="sn-section sn-section--sand">
        <div className="sn-shell sn-timeline-split" data-reveal="">
          <div>
            <span className="sn-eyebrow">Trải nghiệm mượt mà</span>
            <h2
              style={{
                margin: "6px 0 10px",
                fontFamily: "var(--font-serif)",
                color: "var(--navy-900)",
                fontSize: "clamp(1.5rem, 2.5vw, 2rem)",
              }}
            >
              Đặt phòng dễ dàng theo quy trình 4 bước
            </h2>
            <p style={{ margin: 0, color: "var(--muted)" }}>
              Mọi thao tác tìm phòng trống, gộp đơn vào giỏ và theo dõi duyệt đơn đều minh bạch
              theo thời gian thực.
            </p>

            <div className="sn-promise-list">
              <div className="sn-promise-card">
                <ShieldCheckIcon size={20} />
                <div>
                  <strong>Khóa lịch chống đặt trùng</strong>
                  <p>Phòng đang giữ bởi khách khác tự động ẩn khi bạn chọn ngày phù hợp.</p>
                </div>
              </div>
              <div className="sn-promise-card">
                <ClockIcon size={20} />
                <div>
                  <strong>Nhận phòng 14:00 • Trả phòng 12:00</strong>
                  <p>Khoảng thời gian chuẩn giúp vệ sinh, khử khuẩn chu đáo giữa hai đoàn khách.</p>
                </div>
              </div>
              <div className="sn-promise-card">
                <CalendarIcon size={20} />
                <div>
                  <strong>Hủy đơn linh hoạt trước giờ nhận</strong>
                  <p>Chủ động hủy trực tiếp trong Lịch sử đặt phòng khi kế hoạch thay đổi.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="sn-timeline">
            <div className="sn-timeline-step">
              <div className="sn-timeline-step__num">01</div>
              <div>
                <h3>Tìm theo điểm đến &amp; ngày đi</h3>
                <p>Nhập ngày nhận – trả phòng tại thanh tìm kiếm nhanh hoặc chọn thẻ khu vực để lọc phòng trống.</p>
                <small>Gợi ý: Kết hợp bộ lọc giá và chip tiện nghi bên trái.</small>
              </div>
            </div>

            <div className="sn-timeline-step">
              <div className="sn-timeline-step__num">02</div>
              <div>
                <h3>Kiểm tra ảnh &amp; lịch đã đặt</h3>
                <p>Xem album ảnh chi tiết từng góc phòng cùng các khung ngày đã có khách giữ chỗ trước đó.</p>
                <small>Gợi ý: Nhấn nút trái tim để lưu nhanh phòng ưng ý.</small>
              </div>
            </div>

            <div className="sn-timeline-step">
              <div className="sn-timeline-step__num">03</div>
              <div>
                <h3>Đặt ngay hoặc gộp vào Giỏ đặt</h3>
                <p>Gửi đơn tức thì hoặc lưu nhiều phòng vào Giỏ đặt để kiểm tra giao nhau khung giờ và thanh toán một lượt.</p>
                <small>Gợi ý: Chọn chip ghi chú nhanh giờ đến hoặc yêu cầu gối/gửi xe.</small>
              </div>
            </div>

            <div className="sn-timeline-step">
              <div className="sn-timeline-step__num">04</div>
              <div>
                <h3>Theo dõi trạng thái &amp; check-in</h3>
                <p>Kiểm tra đơn chuyển từ Chờ duyệt sang Đã xác nhận trong trang Lịch sử trước khi khởi hành.</p>
                <small>Gợi ý: Mang theo CCCD khớp thông tin tài khoản khi nhận phòng.</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="sn-section">
        <div className="sn-shell sn-tips-faq-grid" data-reveal="">
          <div className="sn-panel">
            <h3>Trạng thái xử lý đơn đặt phòng</h3>
            <div className="sn-legend-list">
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--pending">Chờ duyệt</span>
                <div>
                  <strong>Đơn mới gửi từ khách hàng</strong>
                  <p>Khung ngày của bạn đã được giữ tạm thời chờ Quản trị viên xác nhận.</p>
                </div>
              </div>
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--confirmed">Đã xác nhận</span>
                <div>
                  <strong>Homestay sẵn sàng đón khách</strong>
                  <p>Yêu cầu đã được duyệt hoàn tất và lưu trong lịch sử chuyến đi của bạn.</p>
                </div>
              </div>
              <div className="sn-legend-item">
                <span className="bk-badge bk-badge--cancelled">Đã hủy</span>
                <div>
                  <strong>Đã hủy hoặc từ chối</strong>
                  <p>Lịch trống tự động mở lại ngay để khách hàng khác có thể đặt phòng.</p>
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="sn-section-head" style={{ marginBottom: 16 }}>
              <div>
                <span className="sn-eyebrow">Hỏi đáp</span>
                <h2 style={{ fontSize: "1.65rem" }}>Câu hỏi thường gặp</h2>
              </div>
            </div>

            <div className="sn-faq-list">
              <details className="sn-faq-item">
                <summary>
                  Chức năng Giỏ đặt phòng khác gì so với Đặt ngay?
                  <span className="sn-faq-plus">+</span>
                </summary>
                <p>
                  Nếu bạn muốn đặt nhiều phòng cho gia đình hoặc chia nhiều chặng khác nhau,
                  Giỏ đặt tự động phát hiện đơn trùng khung giờ và cho phép gửi toàn bộ chỉ với
                  một nút bấm.
                </p>
              </details>

              <details className="sn-faq-item">
                <summary>
                  Tôi cần chuẩn bị gì khi tới nhận phòng Homestay?
                  <span className="sn-faq-plus">+</span>
                </summary>
                <p>
                  Vui lòng mang theo CCCD hoặc hộ chiếu của người đứng tên đặt phòng, nhận phòng
                  từ 14:00 và kiểm tra trạng thái đơn Đã xác nhận trong mục Lịch sử.
                </p>
              </details>

              <details className="sn-faq-item">
                <summary>
                  Làm sao để biết phòng có trống vào cuối tuần này không?
                  <span className="sn-faq-plus">+</span>
                </summary>
                <p>
                  Bạn chỉ cần chọn Ngày nhận phòng và Ngày trả phòng trên thanh tìm kiếm hoặc xem
                  trực tiếp mục Tình trạng lịch đặt sắp tới trong trang Chi tiết phòng.
                </p>
              </details>

              <details className="sn-faq-item">
                <summary>
                  Khi thay đổi kế hoạch, tôi có thể tự hủy đơn đặt phòng không?
                  <span className="sn-faq-plus">+</span>
                </summary>
                <p>
                  Có. Miễn là chưa qua thời điểm nhận phòng, bạn có thể nhấn Hủy đơn trực tiếp
                  tại trang Lịch sử đặt phòng.
                </p>
              </details>
            </div>
          </div>
        </div>
      </section>

      <section className="sn-section sn-section--sand">
        <div className="sn-shell" data-reveal="">
          <div className="sn-cta-banner">
            <div>
              <h2>Bắt đầu lên lịch kỳ nghỉ của bạn ngay hôm nay</h2>
              <p>
                Hàng loạt không gian nghỉ dưỡng tinh tế tại Đà Lạt, Sa Pa, Hội An đang sẵn sàng.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button
                type="button"
                className="sn-btn sn-btn--primary"
                onClick={() => {
                  const el = document.getElementById("explore");
                  if (el) el.scrollIntoView({ behavior: "smooth" });
                  setTimeout(() => checkInRef.current?.focus(), 350);
                }}
              >
                <CheckCircleIcon size={17} />
                Chọn ngày đi ngay
              </button>
              <Link to="/bookings" className="sn-btn sn-btn--hero-ghost">
                Xem lịch sử đơn
              </Link>
            </div>
          </div>
        </div>
      </section>

      {toast && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
