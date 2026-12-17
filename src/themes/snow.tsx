import type { Theme } from './types';
import { R, mountain, sparkle } from './pixels';

const pine = (x: number, y: number) => (
  <g key={`p${x}`}>
    {mountain(x, y, 6, '#3f9e7a', '#ffffff', 2)}
    {mountain(x, y + 6, 7, '#3f9e7a', '#ffffff', 2)}
    {R(x - 1, y + 6, 2, 3, '#8a5a2b')}
  </g>
);

export const snow: Theme = {
  id: 'snow',
  name: '눈',
  emoji: '❄️',
  greeting: '눈사람 만들 준비 완료!',
  palette: {
    sky: '#d7efff', sky2: '#eef8ff', frame: '#8cc4f0', frameDark: '#3a65a8', panel: '#eef8ff',
    screen: '#a9dcff', screen2: '#e9f6ff', ink: '#22305e',
    pink: '#ff9cc8', pinkDark: '#d8609c', yellow: '#fff06a', yellowDark: '#c9a31f',
    mint: '#8eeed8', chip: '#2f4d99', grass: '#ffffff', grassDark: '#bcd9f2', soil: '#9cc4e6',
    brick: '#c9e4ff', brickDark: '#8fbbe6', sparkle: '#ffffff',
  },
  character: {
    // 펭귄
    grid: [
      '....kkkk....',
      '..kknnnnkk..',
      '.knnnnnnnnk.',
      '.knwwnnwwnk.',
      'knwkwwwwkwnk',
      'knwwwyywwwnk',
      'knnwpwwpwnnk',
      'knnwwwwwwnnk',
      '.knwwwwwwnk.',
      '..kwwwwwwk..',
      '..yyk..kyy..',
    ],
    colors: { k: '#22305e', n: '#3a4f9e', w: '#ffffff', y: '#ffc93c', p: '#ffb3d1' },
  },
  scene: () => (
    <>
      {mountain(36, 50, 30, '#b9dcf7', '#ffffff', 3)}
      {mountain(112, 50, 36, '#9fcdf2', '#ffffff', 3)}
      {mountain(74, 50, 22, '#c9e6fb', '#ffffff', 3)}
      {sparkle(140, 8, '#ffffff')}{sparkle(14, 12, '#ffffff')}
      {[[8, 30], [26, 18], [52, 6], [66, 24], [92, 10], [104, 30], [126, 22], [150, 32], [84, 36], [40, 40]].map(([x, y]) =>
        R(x, y, 2, 2, '#ffffff'))}
      {/* 눈밭 */}
      {R(0, 50, 160, 22, '#ffffff')}{R(0, 50, 160, 1, '#e3f2ff')}
      {[12, 44, 80, 118, 140].map((x) => R(x, 58 + (x % 7), 8, 1, '#d4eafc'))}
      {pine(16, 38)}{pine(142, 38)}{pine(130, 42)}
      {/* 눈사람 */}
      {R(60, 52, 8, 8, '#ffffff')}{R(59, 53, 10, 6, '#ffffff')}{R(61, 46, 6, 6, '#ffffff')}
      {R(62, 48, 1, 1, '#22305e')}{R(65, 48, 1, 1, '#22305e')}{R(63, 50, 2, 1, '#ff9a5a')}
      {R(60, 52, 8, 1, '#ff9cc8')}
    </>
  ),
};
