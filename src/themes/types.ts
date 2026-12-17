import type { ReactNode } from 'react';

/** 테마 팔레트 → CSS 변수(--이름)로 그대로 주입된다 */
export interface ThemePalette {
  sky: string;        // 페이지 배경(밝은 하늘)
  sky2: string;       // 배경 줄무늬 두 번째 색
  frame: string;      // 오락실 기계 프레임
  frameDark: string;  // 프레임 테두리/그림자
  panel: string;      // 프레임 안쪽 밝은 패널
  screen: string;     // 화면(무대) 위쪽 색
  screen2: string;    // 화면 아래쪽 색
  ink: string;        // 글자/테두리
  pink: string;       // START 헤더 바
  pinkDark: string;
  yellow: string;     // 라벨 배지
  yellowDark: string;
  mint: string;
  chip: string;       // 알약 칩(네이비 계열)
  grass: string;
  grassDark: string;
  soil: string;
  brick: string;
  brickDark: string;
  sparkle: string;
}

export interface Sprite {
  /** 한 글자 = 한 픽셀. '.' 은 투명 */
  grid: string[];
  colors: Record<string, string>;
}

export interface Theme {
  id: string;
  name: string;      // 바다, 도시 ...
  emoji: string;
  palette: ThemePalette;
  character: Sprite;
  greeting: string;  // 캐릭터 말풍선 기본 대사
  /** 화면(무대) 배경 픽셀 일러스트. viewBox 0 0 160 72 기준 */
  scene: () => ReactNode;
}
