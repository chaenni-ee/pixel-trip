import type { Sprite as SpriteData } from '../../themes/types';

interface Props {
  sprite: SpriteData;
  scale?: number;
  className?: string;
  title?: string;
}

/** 문자 그리드 → SVG 픽셀. 가로로 같은 색이 이어지면 하나의 rect로 합친다 */
export function Sprite({ sprite, scale = 4, className, title }: Props) {
  const h = sprite.grid.length;
  const w = Math.max(...sprite.grid.map((r) => r.length));
  const rects: JSX.Element[] = [];
  sprite.grid.forEach((row, y) => {
    let x = 0;
    while (x < row.length) {
      const ch = row[x];
      let len = 1;
      while (row[x + len] === ch) len++;
      const fill = sprite.colors[ch];
      if (ch !== '.' && fill) rects.push(<rect key={`${x}-${y}`} x={x} y={y} width={len} height={1} fill={fill} />);
      x += len;
    }
  });
  return (
    <svg
      className={`sprite ${className ?? ''}`}
      viewBox={`0 0 ${w} ${h}`}
      width={w * scale}
      height={h * scale}
      shapeRendering="crispEdges"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      {rects}
    </svg>
  );
}
