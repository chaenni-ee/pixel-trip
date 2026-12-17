import type { Theme, ThemePalette } from './types';
import { sea } from './sea';
import { city } from './city';
import { snow } from './snow';
import { onsen } from './onsen';
import { forest } from './forest';

/**
 * 테마 추가 방법:
 *  1) themes/ 에 sea.tsx 를 복사해 새 파일을 만들고 id·팔레트·캐릭터·scene 을 바꾼다
 *  2) 아래 배열에 넣으면 끝 (새 여행지 만들기 화면에 자동으로 나타남)
 */
export const THEMES: Theme[] = [sea, city, snow, onsen, forest];

export const getTheme = (id: string | undefined): Theme =>
  THEMES.find((t) => t.id === id) ?? THEMES[0];

const toVar = (key: string) => '--' + key.replace(/[A-Z0-9]/g, (m) => '-' + m.toLowerCase());

/** 팔레트를 :root CSS 변수로 한 번에 적용 */
export function applyTheme(theme: Theme) {
  const root = document.documentElement;
  (Object.keys(theme.palette) as (keyof ThemePalette)[]).forEach((key) => {
    root.style.setProperty(toVar(key), theme.palette[key]);
  });
  root.dataset.theme = theme.id;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme.palette.sky);
}

export type { Theme };
