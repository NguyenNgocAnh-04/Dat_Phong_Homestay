import { ShieldCheckIcon, XIcon } from "./Icons";

export default function ConfirmModal({
  open,
  title = "Xác nhận thao tác",
  message,
  confirmLabel = "Xác nhận",
  cancelLabel = "Quay lại",
  tone = "danger",
  busy = false,
  onConfirm,
  onClose,
}) {
  if (!open) return null;

  return (
    <div className="sn-modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="sn-modal sn-modal--compact" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="sn-modal__close" onClick={onClose} aria-label="Đóng">
          <XIcon size={18} />
        </button>
        <div className="sn-auth-prompt">
          <div className={`sn-auth-prompt__icon sn-auth-prompt__icon--${tone}`}>
            <ShieldCheckIcon size={24} />
          </div>
          <h3>{title}</h3>
          <p>{message}</p>
          <div className="sn-auth-prompt__actions">
            <button
              type="button"
              className="sn-btn sn-btn--ghost"
              onClick={onClose}
              disabled={busy}
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              className={`sn-btn ${tone === "danger" ? "sn-btn--danger" : "sn-btn--emerald"}`}
              onClick={onConfirm}
              disabled={busy}
            >
              {busy ? "Đang xử lý..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
