import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sfx } from '../../lib/sound';

type Variant = 'yellow' | 'pink' | 'mint' | 'white' | 'chip' | 'sky';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
  sound?: Parameters<typeof sfx>[0] | false;
}

/** 눌리는 8비트 버튼 */
export function PixelButton({ variant = 'yellow', size = 'md', sound = 'click', className = '', onClick, ...rest }: BtnProps) {
  return (
    <button
      type="button"
      {...rest}
      className={`px-btn px-btn--${variant} px-btn--${size} ${className}`}
      onClick={(e) => {
        if (sound) sfx(sound);
        onClick?.(e);
      }}
    />
  );
}

/** 노란 라벨 배지 (어두운 그림자) */
export function Badge({ children, variant = 'yellow', className = '' }: { children: ReactNode; variant?: Variant; className?: string }) {
  return <span className={`px-badge px-badge--${variant} ${className}`}>{children}</span>;
}

/** 네이비 알약 칩 */
export function Chip({ children, onClick, className = '' }: { children: ReactNode; onClick?: () => void; className?: string }) {
  const Tag = onClick ? 'button' : 'span';
  return (
    <Tag type={onClick ? 'button' : undefined} className={`px-chip ${className}`} onClick={onClick}>
      {children}
    </Tag>
  );
}

/** 마름모 불릿 */
export function Diamond({ color }: { color?: string }) {
  return (
    <svg className="px-diamond" viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden>
      <rect x="3" y="0" width="1" height="7" fill="var(--ink)" />
      <rect x="2" y="1" width="3" height="5" fill="var(--ink)" />
      <rect x="1" y="2" width="5" height="3" fill="var(--ink)" />
      <rect x="0" y="3" width="7" height="1" fill="var(--ink)" />
      <rect x="3" y="1" width="1" height="5" fill={color ?? 'var(--pink)'} />
      <rect x="2" y="2" width="3" height="3" fill={color ?? 'var(--pink)'} />
      <rect x="1" y="3" width="5" height="1" fill={color ?? 'var(--pink)'} />
      <rect x="3" y="2" width="1" height="1" fill="#fff" />
    </svg>
  );
}

/** 반짝이는 픽셀 별 */
export function Twinkle({ size = 4, color = 'var(--sparkle)', className = '', style }: { size?: number; color?: string; className?: string; style?: React.CSSProperties }) {
  return (
    <svg className={`px-twinkle ${className}`} style={style} viewBox="0 0 5 5" width={5 * size} height={5 * size} shapeRendering="crispEdges" aria-hidden>
      <rect x="2" y="0" width="1" height="5" fill={color} />
      <rect x="0" y="2" width="5" height="1" fill={color} />
      <rect x="1" y="1" width="3" height="3" fill={color} />
      <rect x="2" y="2" width="1" height="1" fill="#fff" />
    </svg>
  );
}

/** 분홍 START 헤더 바가 달린 흰 카드 */
export function PixelCard({
  title, icon, right, children, className = '', headerVariant = 'pink', onHeaderClick,
}: {
  title: ReactNode; icon?: ReactNode; right?: ReactNode; children?: ReactNode; className?: string;
  headerVariant?: 'pink' | 'mint' | 'yellow' | 'sky'; onHeaderClick?: () => void;
}) {
  return (
    <section className={`px-card ${className}`}>
      <header className={`px-card__head px-card__head--${headerVariant}`} onClick={onHeaderClick}>
        <span className="px-card__arrow" aria-hidden>▶</span>
        {icon && <span className="px-card__icon">{icon}</span>}
        <h3 className="px-card__title">{title}</h3>
        <span className="px-card__arrow" aria-hidden>▶</span>
        {right && <div className="px-card__right" onClick={(e) => e.stopPropagation()}>{right}</div>}
      </header>
      {children !== undefined && <div className="px-card__body">{children}</div>}
    </section>
  );
}

/** 외곽선+그림자가 있는 굵은 픽셀 제목 */
export function PixelTitle({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <h1 className={`px-title ${className}`}>{children}</h1>;
}

/** 말풍선 */
export function Bubble({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`px-bubble ${className}`}>{children}</div>;
}
