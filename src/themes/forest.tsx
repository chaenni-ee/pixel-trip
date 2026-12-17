import type { Theme } from './types';
import { R, sparkle } from './pixels';

const tree = (x: number, y: number, c: string, c2: string) => (
  <g key={`t${x}`}>
    {R(x + 5, y + 14, 4, 10, '#9a6234')}
    {R(x + 2, y, 10, 2, c2)}{R(x, y + 2, 14, 10, c)}{R(x + 2, y + 12, 10, 2, c)}
    {R(x + 2, y + 3, 3, 3, c2)}
  </g>
);

export const forest: Theme = {
  id: 'forest',
  name: '숲',
  emoji: '🌳',
  greeting: '숲속 산책 출발~!',
  palette: {
    sky: '#d4f7de', sky2: '#e9fcef', frame: '#7fd3a0', frameDark: '#2f7a5a', panel: '#ecfcf1',
    screen: '#b4f0c8', screen2: '#fdf6c8', ink: '#1f3b37',
    pink: '#ff9ec4', pinkDark: '#d4628f', yellow: '#ffe14d', yellowDark: '#c9971a',
    mint: '#8ff0d0', chip: '#2f6b5a', grass: '#79d97a', grassDark: '#3f9e55', soil: '#b07a4a',
    brick: '#ffc2d8', brickDark: '#e58aae', sparkle: '#ffe14d',
  },
  character: {
    // 개구리
    grid: [
      '.kkk....kkk.',
      'kwkwk..kwkwk',
      'kgggkkkkgggk',
      'kggggggggggk',
      'kgpggggggpgk',
      'kggkggggkggk',
      '.kggkkkkggk.',
      'kggggggggggk',
      'kgllllllllgk',
      '.kggggggggk.',
      'kgk.kkkk.kgk',
    ],
    colors: { k: '#1f3b37', w: '#ffffff', g: '#7fdc6e', l: '#d8f7a8', p: '#ffa0c0' },
  },
  scene: () => (
    <>
      {sparkle(76, 8, '#ffffff')}{sparkle(130, 12, '#ffe14d')}{sparkle(30, 6, '#ffffff')}
      {tree(4, 24, '#4fbf6a', '#7fdc8a')}{tree(26, 30, '#3fae62', '#6fd07e')}
      {tree(112, 26, '#4fbf6a', '#7fdc8a')}{tree(136, 22, '#3fae62', '#6fd07e')}
      {tree(56, 32, '#5cc978', '#8fe39a')}
      {/* 땅 */}
      {R(0, 54, 160, 18, '#79d97a')}{R(0, 54, 160, 2, '#a6ec98')}
      {[6, 22, 40, 66, 90, 108, 128, 150].map((x) => <g key={x}>{R(x, 52, 1, 2, '#3f9e55')}{R(x + 2, 53, 1, 1, '#3f9e55')}</g>)}
      {/* 버섯 */}
      {R(90, 58, 8, 3, '#ff7a8a')}{R(91, 57, 6, 1, '#ff7a8a')}{R(92, 58, 1, 1, '#ffffff')}{R(95, 59, 1, 1, '#ffffff')}{R(93, 61, 2, 3, '#fff3d6')}
      {/* 꽃 */}
      {[[20, 62, '#ffe14d'], [48, 64, '#ff9ec4'], [140, 63, '#ffffff'], [118, 66, '#ff9ec4']].map(([x, y, c]) => (
        <g key={`${x}`}>{R(x as number, y as number, 3, 1, c as string)}{R((x as number) + 1, (y as number) - 1, 1, 3, c as string)}{R((x as number) + 1, y as number, 1, 1, '#ffb347')}</g>
      ))}
      {/* 오솔길 */}
      {R(66, 60, 24, 12, '#e8c98c')}{R(70, 56, 16, 4, '#e8c98c')}
    </>
  ),
};
