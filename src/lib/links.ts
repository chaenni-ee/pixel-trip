import type { LinkItem } from '../types';
import { normalizeUrl, parseYouTubeId } from './youtube';

export interface SiteInfo { name: string; short: string; color: string; fg: string }

const SITES: [RegExp, SiteInfo][] = [
  [/(^|\.)instagram\.com$/, { name: '인스타그램', short: 'IG', color: '#ff7ab6', fg: '#fff' }],
  [/(^|\.)blog\.naver\.com$|(^|\.)m\.blog\.naver\.com$/, { name: '네이버 블로그', short: 'N', color: '#3dd68c', fg: '#fff' }],
  [/(^|\.)naver\.(com|me)$/, { name: '네이버', short: 'N', color: '#3dd68c', fg: '#fff' }],
  [/(^|\.)tistory\.com$/, { name: '티스토리', short: 'T', color: '#ff8a4c', fg: '#fff' }],
  [/(^|\.)brunch\.co\.kr$/, { name: '브런치', short: 'B', color: '#58c9d6', fg: '#fff' }],
  [/(^|\.)tiktok\.com$/, { name: '틱톡', short: 'TT', color: '#2a2a3a', fg: '#7ff0ff' }],
  [/(^|\.)(x|twitter)\.com$/, { name: 'X', short: 'X', color: '#2a2a3a', fg: '#fff' }],
  [/(^|\.)google\.[a-z.]+$|(^|\.)goo\.gl$/, { name: '구글 지도', short: 'G', color: '#6aa8ff', fg: '#fff' }],
  [/(^|\.)(youtube\.com|youtu\.be)$/, { name: 'YouTube', short: '▶', color: '#ff5a5a', fg: '#fff' }],
];

export const hostOf = (url: string) => {
  try { return new URL(normalizeUrl(url)).hostname.replace(/^www\./, ''); } catch { return url; }
};

export function siteOf(url: string): SiteInfo {
  const h = hostOf(url);
  for (const [re, info] of SITES) if (re.test(h)) return info;
  return { name: h, short: (h[0] ?? '?').toUpperCase(), color: '#9aa7ff', fg: '#fff' };
}

export const isVideo = (l: LinkItem) => !!parseYouTubeId(l.url);

/** 자동재생 순서: 대표 영상 먼저, 나머지는 추가한 순서 */
export function videoQueue(links: LinkItem[]) {
  return links
    .map((l) => ({ link: l, id: parseYouTubeId(l.url) }))
    .filter((v): v is { link: LinkItem; id: string } => !!v.id)
    .sort((a, b) => Number(!!b.link.featured) - Number(!!a.link.featured));
}
