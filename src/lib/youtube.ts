// 유튜브: 링크에서 영상 ID 추출 + IFrame Player API 로더

const ID_RE = /^[\w-]{11}$/;

export function normalizeUrl(raw: string): string {
  const s = raw.trim();
  if (!s) return '';
  return /^[a-z][a-z0-9+.-]*:\/\//i.test(s) ? s : `https://${s}`;
}

/** youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID, m.youtube.com, music.youtube.com 지원 */
export function parseYouTubeId(raw: string): string | null {
  let u: URL;
  try { u = new URL(normalizeUrl(raw)); } catch { return null; }
  const host = u.hostname.replace(/^(www|m|music)\./, '');
  let id: string | null = null;
  if (host === 'youtu.be') id = u.pathname.split('/')[1] ?? null;
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    id = u.searchParams.get('v');
    if (!id) {
      const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/);
      id = m?.[2] ?? null;
    }
  }
  return id && ID_RE.test(id) ? id : null;
}

export const ytThumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** 영상 제목 가져오기 (실패하면 null — 오프라인 등) */
export async function fetchYouTubeTitle(url: string): Promise<string | null> {
  const endpoints = [
    `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`,
    `https://noembed.com/embed?url=${encodeURIComponent(url)}`,
  ];
  for (const ep of endpoints) {
    try {
      const ctrl = new AbortController();
      const t = window.setTimeout(() => ctrl.abort(), 4000);
      const res = await fetch(ep, { signal: ctrl.signal });
      window.clearTimeout(t);
      if (!res.ok) continue;
      const j = await res.json();
      if (typeof j.title === 'string' && j.title) return j.title;
    } catch { /* 다음 방법 시도 */ }
  }
  return null;
}

// ── IFrame Player API (필요한 부분만 타입 선언) ──
export interface YTPlayer {
  playVideo(): void;
  pauseVideo(): void;
  mute(): void;
  unMute(): void;
  isMuted(): boolean;
  setVolume(v: number): void;
  loadVideoById(id: string): void;
  destroy(): void;
}
interface YTNamespace {
  Player: new (el: HTMLElement, opts: {
    videoId: string;
    width?: string | number;
    height?: string | number;
    playerVars?: Record<string, string | number>;
    events?: {
      onReady?: (e: { target: YTPlayer }) => void;
      onStateChange?: (e: { data: number; target: YTPlayer }) => void;
      onError?: (e: { data: number }) => void;
    };
  }) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
}
declare global {
  interface Window { YT?: YTNamespace; onYouTubeIframeAPIReady?: () => void }
}

let loading: Promise<YTNamespace> | null = null;

export function loadYT(timeoutMs = 10000): Promise<YTNamespace> {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (loading) return loading;
  loading = new Promise<YTNamespace>((resolve, reject) => {
    if (!navigator.onLine) { reject(new Error('offline')); return; }
    const timer = window.setTimeout(() => reject(new Error('timeout')), timeoutMs);
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      window.clearTimeout(timer);
      resolve(window.YT!);
    };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    s.async = true;
    s.onerror = () => { window.clearTimeout(timer); reject(new Error('load failed')); };
    document.head.appendChild(s);
  }).catch((e) => { loading = null; throw e; });
  return loading;
}

/** 링크 탭에서 영상을 직접 재생하면 위쪽 대표 영상은 멈춘다 */
export const PAUSE_HERO = 'pixeltrip:pause-hero';
