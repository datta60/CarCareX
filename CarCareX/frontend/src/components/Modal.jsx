export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-overlay"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog"
      aria-modal="true"
    >
      <div className="modal-content glass-card">
        <button className="modal-close" onClick={onClose} aria-label="Close">
          <i className="fa-solid fa-xmark"></i>
        </button>
        {title && (
          <h2 style={{
            fontFamily: 'var(--font-headings)',
            fontSize: '1.15rem',
            fontWeight: 700,
            color: 'var(--color-charcoal)',
            marginBottom: '20px',
            paddingRight: '28px',
            letterSpacing: '-0.02em',
          }}>
            {title}
          </h2>
        )}
        <div>{children}</div>
      </div>
    </div>
  );
};

export default Modal;
