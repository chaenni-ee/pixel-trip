import { useEffect, type ReactNode } from 'react';
import { PixelButton } from './PixelUI';

interface Props {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** 폰에서는 아래에서 올라오는 시트, 넓은 화면에서는 가운데 창 */
export function Modal({ open, title, onClose, children, footer }: Props) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="px-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="px-modal__win">
        <header className="px-modal__head">
          <h2>{title}</h2>
          <PixelButton variant="white" size="sm" onClick={onClose} aria-label="닫기">✕</PixelButton>
        </header>
        <div className="px-modal__body">{children}</div>
        {footer && <footer className="px-modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="px-field">
      <span className="px-field__label">{label}</span>
      {children}
      {hint && <span className="px-field__hint">{hint}</span>}
    </label>
  );
}
