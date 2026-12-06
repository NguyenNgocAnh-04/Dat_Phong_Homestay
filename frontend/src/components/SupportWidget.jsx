import { useState } from "react";
import { Link } from "react-router-dom";
import { ClockIcon, HelpCircleIcon, PhoneIcon, SparklesIcon, XIcon } from "./Icons";

export default function SupportWidget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="sn-support">
      {open && (
        <div className="sn-support__card" role="dialog" aria-label="Trung tâm hỗ trợ nhanh">
          <div className="sn-support__head">
            <div>
              <strong>Hỗ trợ đặt phòng 24/7</strong>
              <span>Giải đáp nhanh quy trình giữ chỗ</span>
            </div>
            <button
              type="button"
              className="sn-support__close"
              onClick={() => setOpen(false)}
              aria-label="Đóng hộp hỗ trợ"
            >
              <XIcon size={16} />
            </button>
          </div>
          <div className="sn-support__body">
            <div className="sn-support__item">
              <PhoneIcon size={16} />
              <div>
                <strong>Tổng đài 1900 6868</strong>
                <p>Hỗ trợ đặt gấp &amp; đổi lịch trong ngày</p>
              </div>
            </div>
            <div className="sn-support__item">
              <ClockIcon size={16} />
              <div>
                <strong>Quy chuẩn giờ lưu trú</strong>
                <p>Nhận phòng từ 14:00 • Trả phòng trước 12:00</p>
              </div>
            </div>
            <div className="sn-support__item">
              <SparklesIcon size={16} />
              <div>
                <strong>Mẹo đặt nhiều phòng</strong>
                <p>Dùng Giỏ đặt để kiểm tra trùng lịch &amp; gửi 1 lần</p>
              </div>
            </div>
            <div className="sn-support__links">
              <a href="/#guide" onClick={() => setOpen(false)}>
                Hướng dẫn 4 bước
              </a>
              <Link to="/bookings" onClick={() => setOpen(false)}>
                Kiểm tra đơn
              </Link>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        className={`sn-support__fab ${open ? "is-open" : ""}`}
        onClick={() => setOpen((v) => !v)}
        aria-label="Mở hỗ trợ nhanh"
      >
        <span className="sn-support__ring" aria-hidden="true" />
        {open ? <XIcon size={22} /> : <HelpCircleIcon size={22} />}
        <span className="sn-support__label">Hỗ trợ</span>
      </button>
    </div>
  );
}
