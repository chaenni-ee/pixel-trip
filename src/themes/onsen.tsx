import type { Theme } from './types';
import { R, mountain, sparkle } from './pixels';

const steam = (x: number, y: number) => (
  <g key={`s${x}`} className="steam">
    {R(x, y, 2, 3, '#ffffff')}{R(x + 2, y - 3, 2, 3, '#ffffff')}{R(x, y - 6, 2, 3, '#ffffff')}{R(x + 2, y - 9, 2, 2, '#ffffff')}
  </g>
);

export const onsen: Theme = {
  id: 'onsen',
  name: '온천',
  emoji: '♨️',
  greeting: '뜨끈하게 몸 좀 녹이자~',
  palette: {
    sky: '#ffe1d6', sky2: '#fff0ea', frame: '#f6a58f', frameDark: '#a84d4d', panel: '#fff2ec',
    screen: '#ffc9b8', screen2: '#ffe9d9', ink: '#4a2240',
    pink: '#ff8fb3', pinkDark: '#d4567f', yellow: '#ffe066', yellowDark: '#c9921c',
    mint: '#8ce6d2', chip: '#6a3a73', grass: '#9edc8a', grassDark: '#5aa55a', soil: '#b98a6a',
    brick: '#f7c3a8', brickDark: '#d9907a', sparkle: '#ffe066',
  },
  character: {
    // 수건 얹은 카피바라
    grid: [
      '....wwww....',
      '...wwppww...',
      '.kkkkkkkkkk.',
      'kbbbbbbbbbbk',
      'kbbkbbbbkbbk',
      'kbbbbbbbbbbk',
      'kbpbbddbbpbk',
      'kbbbbddbbbbk',
      'cccccccccccc',
      'cwccccccwccc',
      'cccccccccccc',
    ],
    colors: { k: '#4a2240', b: '#c98a5e', d: '#7a4a35', p: '#ffa0b8', w: '#ffffff', c: '#7fd9e6' },
  },
  scene: () => (
    <>
      {mountain(30, 46, 26, '#f2a6a0', undefined, 3)}
      {mountain(128, 46, 32, '#e8918f', undefined, 3)}
      {/* 단풍 나무 */}
      {R(140, 26, 14, 10, '#ff8f6b')}{R(142, 23, 10, 3, '#ffa77d')}{R(146, 36, 2, 10, '#8a5a2b')}
      {R(8, 30, 12, 8, '#ffb35c')}{R(13, 38, 2, 8, '#8a5a2b')}
      {sparkle(60, 10, '#ffffff')}{sparkle(102, 6, '#ffe066')}
      {/* 땅 */}
      {R(0, 46, 160, 26, '#c9a88a')}{R(0, 46, 160, 2, '#e0c3a6')}
      {/* 탕 */}
      {R(36, 52, 88, 14, '#7a6a72')}{R(38, 54, 84, 10, '#7fd9e6')}{R(38, 54, 84, 2, '#b8f0f5')}
      {[36, 50, 64, 78, 92, 106, 116].map((x) => R(x, 50, 10, 3, '#9a8a92'))}
      {[44, 68, 92, 112].map((x) => R(x, 58, 5, 1, '#ffffff'))}
      {steam(52, 48)}{steam(78, 46)}{steam(104, 48)}
      {/* 대나무 울타리 */}
      {[2, 8, 14, 20, 140, 146, 152].map((x) => <g key={x}>{R(x, 40, 4, 22, '#9edc8a')}{R(x, 46, 4, 1, '#5aa55a')}</g>)}
    </>
  ),
};
