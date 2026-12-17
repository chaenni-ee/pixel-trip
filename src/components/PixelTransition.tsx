import { useEffect, useRef, useState } from 'react';

const COLS = 8;
const ROWS = 14;

/** 테마가 바뀔 때 픽셀 타일이 대각선 방향으로 사라지는 전환 효과 */
export function PixelTransition({ themeId, color }: { themeId: string; color: string }) {
  const first = useRef(true);
  const [run, setRun] = useState<{ n: number; color: string } | null>(null);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const n = Date.now();
    setRun({ n, color });
    const t = window.setTimeout(() => setRun((r) => (r?.n === n ? null : r)), 700);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [themeId]);

  if (!run) return null;
  const cells = [];
  for (let y = 0; y < ROWS; y++)
    for (let x = 0; x < COLS; x++)
      cells.push(<i key={`${x}-${y}`} style={{ background: run.color, animationDelay: `${(x + y) * 22}ms` }} />);
  return <div key={run.n} className="px-transition" style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }} aria-hidden>{cells}</div>;
}
