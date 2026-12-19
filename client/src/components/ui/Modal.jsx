import { X } from "lucide-react";

const Modal = ({ title, subtitle, onClose, children, wide = false }) => {
    return (
        <div className="modal-backdrop" role="presentation">
            <div
                className={`modal ${wide ? "modal-wide" : ""}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <header className="modal-head">
                    <div>
                        <h2 id="modal-title">{title}</h2>
                        {subtitle && <p className="modal-sub">{subtitle}</p>}
                    </div>
                    <button
                        type="button"
                        className="icon-btn"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </header>
                <div className="modal-body">{children}</div>
            </div>
        </div>
    );
};

export default Modal;
