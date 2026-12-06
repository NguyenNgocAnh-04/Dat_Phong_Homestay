import { useLocation, useNavigate } from "react-router-dom";
import { LockIcon, XIcon } from "./Icons";

export default function AuthPromptModal({ open, onClose, message }) {
  const navigate = useNavigate();
  const location = useLocation();

  if (!open) return null;

  return (
    <div className="sn-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="sn-modal sn-modal--compact" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sn-modal__close" onClick={onClose} aria-label="Đóng">
          <XIcon size={18} />
        </button>
        <div className="sn-auth-prompt">
          <div className="sn-auth-prompt__icon">
            <LockIcon size={24} />
          </div>
          <h3>Đăng nhập để hoàn tất đặt phòng</h3>
          <p>
            {message ||
              "Vui lòng đăng nhập tài khoản để gửi yêu cầu giữ phòng và theo dõi trạng thái xử lý theo thời gian thực."}
          </p>
          <div className="sn-auth-prompt__actions">
            <button
              type="button"
              className="sn-btn sn-btn--primary"
              onClick={() => {
                onClose();
                navigate("/login", { state: { from: location } });
              }}
            >
              Đăng nhập ngay
            </button>
            <button
              type="button"
              className="sn-btn sn-btn--outline"
              onClick={() => {
                onClose();
                navigate("/register", { state: { from: location } });
              }}
            >
              Tạo tài khoản mới
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
