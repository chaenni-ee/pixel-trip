import { useEffect, useRef, useState } from 'react';
import { loadYT, PAUSE_HERO, type YTPlayer } from '../lib/youtube';
import { sfx } from '../lib/sound';

interface Props {
  queue: { id: string; title: string }[];
}

/**
 * 오락실 화면 속 TV. 대표 영상부터 음소거 자동재생 → 끝나면 다음 영상.
 * 브라우저 정책상 소리는 사용자가 "소리 켜기"를 눌러야 켜진다.
 */
export function HeroVideo({ queue }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const idxRef = useRef(0);
  const [idx, setIdx] = useState(0);
  const [muted, setMuted] = useState(true);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const queueRef = useRef(queue);
  queueRef.current = queue;
  const key = queue.map((q) => q.id).join(',');

  const go = (n: number) => {
    const q = queueRef.current;
    if (!q.length) return;
    const i = ((n % q.length) + q.length) % q.length;
    idxRef.current = i;
    setIdx(i);
    playerRef.current?.loadVideoById(q[i].id);
  };

  useEffect(() => {
    const box = boxRef.current;
    if (!box || !queue.length) return;
    let dead = false;
    idxRef.current = 0;
    setIdx(0);
    setStatus('loading');
    // React가 관리하지 않는 자식 div에 플레이어를 붙인다 (iframe으로 교체되므로)
    const mount = document.createElement('div');
    box.appendChild(mount);

    loadYT()
      .then((YT) => {
        if (dead) return;
        playerRef.current = new YT.Player(mount, {
          videoId: queue[0].id,
          width: '100%',
          height: '100%',
          playerVars: { autoplay: 1, mute: 1, playsinline: 1, rel: 0, modestbranding: 1, controls: 1 },
          events: {
            onReady: (e) => {
              e.target.mute();
              e.target.playVideo();
              setStatus('ready');
            },
            onStateChange: (e) => {
              if (e.data === 0) go(idxRef.current + 1); // ENDED → 다음 영상
            },
            onError: () => {
              // 삭제·비공개·퍼가기 금지 영상은 건너뛰기
              if (queueRef.current.length > 1) go(idxRef.current + 1);
              else setStatus('error');
            },
          },
        });
      })
      .catch(() => !dead && setStatus('error'));

    const pause = () => playerRef.current?.pauseVideo();
    window.addEventListener(PAUSE_HERO, pause);
    return () => {
      dead = true;
      window.removeEventListener(PAUSE_HERO, pause);
      try { playerRef.current?.destroy(); } catch { /* 이미 제거됨 */ }
      playerRef.current = null;
      box.innerHTML = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const unmute = () => {
    const p = playerRef.current;
    if (!p) return;
    p.unMute();
    p.setVolume(70);
    p.playVideo();
    setMuted(false);
    sfx('click');
  };

  const cur = queue[idx];

  return (
    <div className="tv">
      <div className="tv__screen">
        <div className="tv__player" ref={boxRef} />
        {status !== 'ready' && (
          <div className={`tv__static ${status === 'error' ? 'is-error' : ''}`}>
            <span>{status === 'error' ? '📡 지금은 영상을 불러올 수 없어요' : 'LOADING…'}</span>
          </div>
        )}
        {status === 'ready' && muted && (
          <button type="button" className="tv__unmute" onClick={unmute}>🔇 눌러서 소리 켜기</button>
        )}
      </div>
      <div className="tv__bar">
        <button type="button" className="tv__btn" onClick={() => { sfx('click'); go(idx - 1); }} disabled={queue.length < 2} aria-label="이전 영상">◀</button>
        <span className="tv__title" title={cur?.title}>
          <b>{idx + 1}/{queue.length}</b> {cur?.title || 'YouTube 영상'}
        </span>
        <button type="button" className="tv__btn" onClick={() => { sfx('click'); go(idx + 1); }} disabled={queue.length < 2} aria-label="다음 영상">▶</button>
      </div>
    </div>
  );
}
