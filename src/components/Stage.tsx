import type { Theme } from '../themes';

/** 테마 배경 픽셀 일러스트 (viewBox 160x72) */
export function Scene({ theme, className = '' }: { theme: Theme; className?: string }) {
  return (
    <svg className={`scene ${className}`} viewBox="0 0 160 72" preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" aria-hidden>
      {theme.scene()}
    </svg>
  );
}

/** 화면 아래 픽셀 풀밭 + 벽돌 바닥 (CSS 변수 색) */
export function Floor() {
  const f = (v: string) => ({ fill: `var(--${v})` });
  return (
    <svg className="floor" width="100%" height="64" aria-hidden shapeRendering="crispEdges">
      <defs>
        <pattern id="px-grass" width="16" height="20" patternUnits="userSpaceOnUse">
          <rect y="8" width="16" height="12" style={f('grass')} />
          <rect x="2" y="4" width="4" height="4" style={f('grass')} />
          <rect x="10" y="2" width="4" height="6" style={f('grass')} />
          <rect x="12" y="0" width="2" height="2" style={f('grass')} />
          <rect x="10" y="10" width="2" height="2" style={f('grass-dark')} />
          <rect x="4" y="14" width="2" height="2" style={f('grass-dark')} />
          <rect x="0" y="18" width="16" height="2" style={f('grass-dark')} />
        </pattern>
        <pattern id="px-brick" width="32" height="22" patternUnits="userSpaceOnUse">
          <rect width="32" height="22" style={f('brick-dark')} />
          <rect x="0" y="0" width="14" height="9" style={f('brick')} />
          <rect x="16" y="0" width="16" height="9" style={f('brick')} />
          <rect x="0" y="11" width="6" height="9" style={f('brick')} />
          <rect x="8" y="11" width="16" height="9" style={f('brick')} />
          <rect x="26" y="11" width="6" height="9" style={f('brick')} />
          <rect x="2" y="2" width="4" height="2" fill="#ffffff66" />
          <rect x="18" y="2" width="4" height="2" fill="#ffffff66" />
          <rect x="10" y="13" width="4" height="2" fill="#ffffff66" />
        </pattern>
      </defs>
      <rect width="100%" height="20" fill="url(#px-grass)" />
      <rect y="20" width="100%" height="44" fill="url(#px-brick)" />
    </svg>
  );
}
