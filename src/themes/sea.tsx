import type { Theme } from './types';
import { R, cloud, sparkle } from './pixels';

export const sea: Theme = {
  id: 'sea',
  name: '바다',
  emoji: '🌊',
  greeting: '파도 소리 들으러 가자!',
  palette: {
    sky: '#bfeaff', sky2: '#d9f4ff', frame: '#7cc6f2', frameDark: '#2f5fa8', panel: '#e3f6ff',
    screen: '#8fdcff', screen2: '#c8f0ff', ink: '#232a5c',
    pink: '#ff94c4', pinkDark: '#d85a98', yellow: '#ffe14d', yellowDark: '#c9971a',
    mint: '#7fe8cf', chip: '#2e4a9e', grass: '#79d97a', grassDark: '#3f9e55', soil: '#c98c5a',
    brick: '#ffb3d1', brickDark: '#e57aa8', sparkle: '#ffe14d',
  },
  character: {
    // 꽃게
    grid: [
      'kk........kk',
      'krk......krk',
      'krrk....krrk',
      '.kkk.kk.kkk.',
      '...kwkkwk...',
      '..kkrrrrkk..',
      '.krrrrrrrrk.',
      'krpkrrrrkprk',
      'krrrrkkrrrrk',
      '.krrrrrrrrk.',
      '.k.kk..kk.k.',
    ],
    colors: { k: '#232a5c', r: '#ff7a7a', w: '#ffffff', p: '#ffc2dc' },
  },
  scene: () => (
    <>
      {/* 해 */}
      {R(128, 6, 12, 12, '#fff3a6')}{R(126, 8, 16, 8, '#fff3a6')}{R(130, 4, 8, 16, '#fff3a6')}
      {R(130, 8, 8, 8, '#ffe14d')}
      {cloud(14, 8)}{cloud(70, 14)}
      {sparkle(52, 8, '#ffffff')}{sparkle(108, 22, '#ffe14d')}
      {/* 바다 */}
      {R(0, 34, 160, 22, '#4fb6ee')}{R(0, 34, 160, 3, '#7fd0ff')}
      {[0, 20, 40, 60, 80, 100, 120, 140].map((x) => (
        <g key={x}>{R(x + 4, 40, 6, 1, '#ffffff')}{R(x + 13, 47, 5, 1, '#d6f3ff')}</g>
      ))}
      {/* 돛단배 */}
      {R(96, 28, 1, 8, '#232a5c')}{R(97, 29, 6, 5, '#ffffff')}{R(97, 29, 1, 5, '#ff94c4')}
      {R(91, 36, 14, 2, '#ff94c4')}{R(93, 38, 10, 1, '#d85a98')}
      {/* 모래사장 */}
      {R(0, 56, 160, 16, '#ffe3a3')}{R(0, 56, 160, 2, '#fff0c8')}
      {[8, 30, 57, 88, 117, 146].map((x) => R(x, 62 + (x % 5), 2, 1, '#e9bf6f'))}
      {/* 야자수 */}
      {R(18, 38, 3, 20, '#b0703c')}{R(19, 38, 1, 20, '#d18e52')}
      {R(10, 34, 20, 3, '#3f9e55')}{R(14, 32, 12, 2, '#5fc06a')}{R(8, 37, 5, 2, '#3f9e55')}{R(27, 37, 5, 2, '#3f9e55')}
      {R(17, 37, 3, 3, '#8a5a2b')}
      {/* 불가사리 */}
      {R(134, 64, 5, 1, '#ff8f6b')}{R(136, 62, 1, 5, '#ff8f6b')}
    </>
  ),
};
