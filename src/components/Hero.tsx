import { useEffect, useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { getCountdown } from '../lib/countdown';
import { fmtRange } from '../lib/dates';
import { Badge, Bubble, PixelButton, PixelTitle, Twinkle } from './pixel/PixelUI';
import { Sprite } from './pixel/Sprite';
import { Scene } from './Stage';
import { sfx } from '../lib/sound';

const LINES = ['여권 챙겼지?', '맛집 리스트 최고!', '사진 많이 찍자 📸', '보조배터리 충전 완료!', '두근두근 ✨', '길 잃어도 괜찮아~'];

export function Hero({ trip, theme, onEdit }: { trip: Trip; theme: Theme; onEdit: () => void }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const cd = getCountdown(trip, now);
  const [talk, setTalk] = useState<{ text: string; n: number } | null>(null);
  useEffect(() => {
    if (!talk) return;
    const t = window.setTimeout(() => setTalk(null), 2400);
    return () => window.clearTimeout(t);
  }, [talk]);
  const poke = () => {
    sfx('open');
    const pool = [theme.greeting, ...LINES];
    setTalk((prev) => {
      let text = pool[Math.floor(Math.random() * pool.length)];
      if (text === prev?.text) text = pool[(pool.indexOf(text) + 1) % pool.length];
      return { text, n: Date.now() };
    });
  };

  return (
    <section className="hero">
      <div className="hero__screen">
        <Twinkle className="hero__tw hero__tw--1" size={3} color="#ffffff" />
        <Twinkle className="hero__tw hero__tw--2" size={4} />
        <div className="hero__badges">
          <Badge>{theme.emoji} {theme.name} 여행</Badge>
          <Badge variant={cd.urgent ? 'pink' : 'yellow'} className={cd.urgent ? 'is-blink' : ''}>{cd.label}</Badge>
        </div>
        <PixelTitle>{trip.name}</PixelTitle>
        <p className="hero__dates">{fmtRange(trip.startDate, trip.endDate)}</p>
        <div className="hero__stage">
          <Scene theme={theme} />
          <div className="hero__char">
            <Bubble key={talk?.n ?? 'cd'} className={talk ? 'is-talk' : ''}>{talk ? talk.text : cd.sub ?? theme.greeting}</Bubble>
            <button type="button" className="hero__poke" onClick={poke} aria-label={`${theme.name} 캐릭터 쓰다듬기`}>
              <span key={talk?.n ?? 0} className={talk ? 'jump' : ''}>
                <Sprite sprite={theme.character} scale={4} title={`${theme.name} 캐릭터`} className="bob" />
              </span>
            </button>
          </div>
        </div>
        <PixelButton variant="white" size="sm" className="hero__tool hero__tool--edit" onClick={onEdit} aria-label="여행지 수정" title="여행지 수정">✎</PixelButton>
      </div>
    </section>
  );
}
