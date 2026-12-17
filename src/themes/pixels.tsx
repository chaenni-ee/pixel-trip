import type { ReactNode } from 'react';

/** 픽셀 일러스트용 작은 헬퍼들 (모두 정수 좌표, crispEdges) */
let k = 0;
export const R = (x: number, y: number, w: number, h: number, fill: string): ReactNode => (
  <rect key={`r${k++}`} x={x} y={y} width={w} height={h} fill={fill} />
);

/** 계단식 삼각형(산) — 꼭대기 폭 2, 한 줄 내려갈 때마다 양쪽으로 step 만큼 넓어짐 */
export function mountain(cx: number, baseY: number, height: number, fill: string, cap?: string, step = 2): ReactNode[] {
  const out: ReactNode[] = [];
  for (let i = 0; i < height; i++) {
    const half = 1 + i * step / 2;
    const color = cap && i < Math.ceil(height / 3) ? cap : fill;
    out.push(R(Math.round(cx - half), baseY - height + i, Math.round(half * 2), 1, color));
  }
  return out;
}

/** 4방향 반짝이 별 */
export function sparkle(x: number, y: number, c: string, size = 1): ReactNode[] {
  const s = size;
  return [R(x, y - 2 * s, s, s * 5, c), R(x - 2 * s, y, s * 5, s, c), R(x - s, y - s, s * 3, s * 3, c), R(x, y, s, s, '#fff')];
}

/** 픽셀 구름 */
export function cloud(x: number, y: number, c = '#ffffff'): ReactNode[] {
  return [R(x + 3, y, 6, 2, c), R(x + 1, y + 2, 12, 2, c), R(x, y + 4, 16, 2, c), R(x + 9, y + 1, 4, 2, c)];
}
