import { copyText } from '../lib/clipboard';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';

/** 누르면 복사되는 알약 칩 */
export function CopyChip({ text, label, className = '' }: { text: string; label?: string; className?: string }) {
  const toast = useToast();
  if (!text) return <span className="px-chip px-chip--empty">{label ? `${label} 없음` : '-'}</span>;
  return (
    <button
      type="button"
      className={`px-chip px-chip--copy ${className}`}
      title="눌러서 복사"
      onClick={async (e) => {
        e.stopPropagation();
        const ok = await copyText(text);
        sfx(ok ? 'copy' : 'error');
        toast(ok ? `📋 복사했어요! ${text.length > 18 ? '' : text}` : '복사에 실패했어요');
      }}
    >
      {label && <span className="px-chip__label">{label}</span>}
      <span className="px-chip__text">{text}</span>
      <span aria-hidden className="px-chip__icon">⧉</span>
    </button>
  );
}
