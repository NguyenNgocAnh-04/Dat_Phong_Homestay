import { Link } from "react-router-dom";
import { BrandLogoIcon, ClockIcon, MapPinIcon, PhoneIcon, ShieldCheckIcon } from "./Icons";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="sn-footer">
      <div className="sn-shell sn-footer__grid">
        <div className="sn-footer__brand">
          <div className="sn-footer__logo">
            <BrandLogoIcon size={34} />
            <div>
              <strong>StayNest Boutique</strong>
              <span>Nghỉ dưỡng bản địa • Trải nghiệm tinh tế</span>
            </div>
          </div>
          <p>
            Không gian đặt phòng Homestay ấm cúng theo từng vùng đất Việt Nam. Tìm nhanh theo
            ngày trống thực tế, lưu điểm yêu thích và quản lý lịch trình dễ dàng.
          </p>
          <div className="sn-footer__trust">
            <ShieldCheckIcon size={16} />
            <span>Giá niêm yết trọn gói • Không phí phát sinh</span>
          </div>
        </div>

        <div className="sn-footer__col">
          <h4>Khám phá nhanh</h4>
          <ul>
            <li>
              <Link to="/#explore">Bộ sưu tập Homestay</Link>
            </li>
            <li>
              <Link to="/?wishlist=1#explore">Danh sách đã lưu</Link>
            </li>
            <li>
              <Link to="/cart">Giỏ đặt nhiều phòng</Link>
            </li>
            <li>
              <Link to="/bookings">Lịch sử chuyến đi</Link>
            </li>
          </ul>
        </div>

        <div className="sn-footer__col">
          <h4>Vùng đất nổi bật</h4>
          <ul>
            <li>
              <Link to="/?location=%C4%90%C3%A0%20L%E1%BA%A1t%2C%20L%C3%A2m%20%C4%90%E1%BB%93ng#explore">
                <MapPinIcon size={14} /> Đà Lạt
              </Link>
            </li>
            <li>
              <Link to="/?location=Sa%20Pa%2C%20L%C3%A0o%20Cai#explore">
                <MapPinIcon size={14} /> Sa Pa
              </Link>
            </li>
            <li>
              <Link to="/?location=H%E1%BB%99i%20An%2C%20Qu%E1%BA%A3ng%20Nam#explore">
                <MapPinIcon size={14} /> Hội An
              </Link>
            </li>
            <li>
              <Link to="/?location=Ba%20V%C3%AC%2C%20H%C3%A0%20N%E1%BB%99i#explore">
                <MapPinIcon size={14} /> Ba Vì
              </Link>
            </li>
          </ul>
        </div>

        <div className="sn-footer__col">
          <h4>Đồng hành cùng bạn</h4>
          <ul className="sn-footer__contact">
            <li>
              <PhoneIcon size={14} /> Hỗ trợ: 1900 6868
            </li>
            <li>
              <ClockIcon size={14} /> Nhận phòng 14:00 • Trả 12:00
            </li>
            <li>
              <a href="/#guide">Quy trình giữ chỗ</a>
            </li>
            <li>
              <a href="/#faq">Giải đáp thắc mắc</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="sn-footer__bottom">
        <div className="sn-shell sn-footer__bottom-row">
          <span>© {CURRENT_YEAR} StayNest Boutique Homestay. Bảo lưu mọi quyền.</span>
          <span>Trải nghiệm nghỉ dưỡng chọn lọc tại Việt Nam</span>
        </div>
      </div>
    </footer>
  );
}
