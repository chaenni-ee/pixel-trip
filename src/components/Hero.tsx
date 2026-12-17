import { useEffect, useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { getCountdown } from '../lib/countdown';
import { fmtRange } from '../lib/dates';
import { Badge, Bubble, PixelButton, PixelTitle, Twinkle } from './pixel/PixelUI';
import { Sprite } from './pixel/Sprite';
import { Scene } from './Stage';

export function Hero({ trip, theme, onEdit }: { trip: Trip; theme: Theme; onEdit: () => void }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(t);
  }, []);
  const cd = getCountdown(trip, now);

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
            <Bubble>{cd.sub ?? theme.greeting}</Bubble>
            <Sprite sprite={theme.character} scale={4} title={`${theme.name} 캐릭터`} className="bob" />
          </div>
        </div>
        <PixelButton variant="white" size="sm" className="hero__edit" onClick={onEdit} aria-label="여행지 수정">✎ 수정</PixelButton>
      </div>
    </section>
  );
}
