import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useI18n } from '../i18n';
import './Modal.css';

let activeModals = [];

function Modal({ open, onClose, title, children, hideClose = false, size, className = '' }) {
  const { t } = useI18n();
  const modalIdRef = useRef(null);
  const [stackIndex, setStackIndex] = useState(() => activeModals.length);

  if (!modalIdRef.current) {
    modalIdRef.current = Symbol('modal');
  }

  useEffect(() => {
    if (!open) return;
    const id = modalIdRef.current;
    if (!activeModals.includes(id)) {
      activeModals.push(id);
    }
    setStackIndex(activeModals.indexOf(id));

    const prevOverflow = document.body.style.overflow;
    if (activeModals.length === 1) {
      document.body.style.overflow = 'hidden';
    }

    const handleKey = (event) => {
      if (event.key === 'Escape' && !hideClose) {
        if (activeModals[activeModals.length - 1] === id) {
          event.stopPropagation();
          onClose?.();
        }
      }
    };

    window.addEventListener('keydown', handleKey);

    return () => {
      window.removeEventListener('keydown', handleKey);
      activeModals = activeModals.filter((m) => m !== id);
      if (activeModals.length === 0) {
        document.body.style.overflow = prevOverflow;
      }
    };
  }, [open, onClose, hideClose]);

  if (!open || typeof document === 'undefined') return null;

  const zIndex = 1100 + Math.max(0, stackIndex) * 20;

  const modalContent = (
    <div
      className="modal-backdrop"
      style={{ zIndex }}
      onClick={(e) => {
        e.stopPropagation();
        onClose?.();
      }}
    >
      <div
        className={`modal-card${size ? ` is-${size}` : ''}${className ? ` ${className}` : ''}`}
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
              onClick={(e) => {
                e.stopPropagation();
                onClose?.();
              }}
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

  return createPortal(modalContent, document.body);
}

export default Modal;

