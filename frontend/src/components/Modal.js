import { useEffect } from 'react';
import { useI18n } from '../i18n';
import './Modal.css';

function Modal({ open, onClose, title, children, hideClose = false, size }) {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const handleKey = (event) => {
      if (event.key === 'Escape' && !hideClose) onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose, hideClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal-card${size === 'compact' ? ' is-compact' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title || t('Dialog')}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="modal-header">
          <h4>{title}</h4>
          {!hideClose && (
            <button
              type="button"
              className="modal-close"
              onClick={onClose}
              aria-label={t('Close')}
            >
              ×
            </button>
          )}
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
