import type { Theme } from './types';
import { R, sparkle } from './pixels';

const buildings: [number, number, number, string][] = [
  // x, width, height, color
  [0, 14, 26, '#a99cf0'], [14, 10, 36, '#8f80e6'], [26, 16, 22, '#b7a9ff'], [44, 12, 40, '#9a8bf0'],
  [58, 18, 28, '#c3b6ff'], [78, 10, 44, '#8576dd'], [90, 16, 24, '#b0a2fa'], [108, 12, 34, '#9a8bf0'],
  [122, 18, 20, '#c3b6ff'], [142, 18, 30, '#a99cf0'],
];

export const city: Theme = {
  id: 'city',
  name: '도시',
  emoji: '🏙️',
  greeting: '골목마다 맛집 탐험!',
  palette: {
    sky: '#e4dcff', sky2: '#f1ecff', frame: '#a897f5', frameDark: '#4b3c9e', panel: '#f1edff',
    screen: '#c9bcff', screen2: '#ffd6ea', ink: '#2a2560',
    pink: '#ff8fbf', pinkDark: '#d4579a', yellow: '#ffe45c', yellowDark: '#c99a1f',
    mint: '#86ecd4', chip: '#3b3593', grass: '#7cd98c', grassDark: '#3f9e60', soil: '#9b8bd9',
    brick: '#ffb8d6', brickDark: '#e07fae', sparkle: '#ffe45c',
  },
  character: {
    // 배낭 멘 고양이
    grid: [
      '.k........k.',
      'kpk......kpk',
      'kppkkkkkkppk',
      'kppppppppppk',
      'kppkppppkppk',
      'krppppppppqk',
      'kpppkwwkpppk',
      '.kppppppppk.',
      '..kyyyyyyk..',
      '.kpkyyyykpk.',
      '.kkk.kk.kkk.',
    ],
    colors: { k: '#2a2560', p: '#fff4f8', r: '#ff9ec7', q: '#ff9ec7', w: '#ff7fb0', y: '#ffe45c' },
  },
  scene: () => (
    <>
      {sparkle(20, 8, '#ffffff')}{sparkle(140, 10, '#ffe45c')}{sparkle(98, 4, '#ffffff')}
      {/* 달 */}
      {R(60, 6, 8, 8, '#fff6b8')}{R(58, 8, 12, 4, '#fff6b8')}{R(63, 7, 5, 5, '#c9bcff')}
      {buildings.map(([x, w, h, c]) => {
        const top = 58 - h;
        const wins = [];
        for (let yy = top + 3; yy < 54; yy += 5)
          for (let xx = x + 2; xx < x + w - 2; xx += 4)
            wins.push(R(xx, yy, 2, 2, (xx + yy) % 3 === 0 ? '#fff6b8' : '#e8e2ff'));
        return <g key={x}>{R(x, top, w, h, c)}{R(x, top, w, 1, '#ffffff55')}{wins}</g>;
      })}
      {/* 타워 */}
      {R(83, 6, 1, 8, '#2a2560')}{R(82, 12, 3, 2, '#ff8fbf')}
      {/* 도로 */}
      {R(0, 58, 160, 14, '#7a6fc7')}{R(0, 58, 160, 2, '#a99cf0')}
      {[4, 28, 52, 76, 100, 124, 148].map((x) => R(x, 65, 10, 1, '#fff6b8'))}
    </>
  ),
};
