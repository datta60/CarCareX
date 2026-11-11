export const Toast = ({ toasts, onDismiss }) => {
  if (!toasts?.length) return null;

  const getIcon = (type) => ({
    success: 'fa-circle-check',
    error:   'fa-circle-xmark',
    warning: 'fa-triangle-exclamation',
    info:    'fa-circle-info',
  }[type] || 'fa-circle-info');

  return (
    <div className="toast-container">
      {toasts.map(t => (
        <div key={t.id} className={`toast ${t.type || 'info'}`} role="alert">
          <div className="toast-icon">
            <i className={`fa-solid ${getIcon(t.type)}`}></i>
          </div>
          <div style={{ flex: 1, fontSize: '0.875rem', color: 'var(--color-text)', lineHeight: 1.4 }}>
            {t.message}
          </div>
          {onDismiss && (
            <button onClick={() => onDismiss(t.id)}
              style={{ background: 'none', border: 'none', color: 'var(--color-subtle)', cursor: 'pointer', padding: '2px 4px', fontSize: '0.95rem' }}
              aria-label="Dismiss">
              <i className="fa-solid fa-xmark"></i>
            </button>
          )}
        </div>
      ))}
    </div>
  );
};

export default Toast;
