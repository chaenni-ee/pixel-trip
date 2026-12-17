import { useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { sfx } from '../lib/sound';
import { Chip, Diamond, PixelCard } from './pixel/PixelUI';
import { Sprite } from './pixel/Sprite';
import { Schedule, type CoreEditRequest } from './Schedule';

const TABS = [
  { id: 'schedule', label: '일정', icon: '🗓️', stage: 0 },
  { id: 'packing', label: '준비물', icon: '🎒', stage: 4 },
  { id: 'links', label: '영상·링크', icon: '📺', stage: 5 },
  { id: 'memo', label: '메모', icon: '📝', stage: 0 },
] as const;
type TabId = (typeof TABS)[number]['id'];

interface Props {
  trip: Trip;
  theme: Theme;
  onChange: (fn: (t: Trip) => Trip) => void;
  onEditCore: (req: CoreEditRequest) => void;
}

export function Sections({ trip, theme, onChange, onEditCore }: Props) {
  const [tab, setTab] = useState<TabId>('schedule');
  const cur = TABS.find((t) => t.id === tab)!;
  return (
    <>
      <div className="panel" role="tablist" aria-label="여행 메뉴">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`panel__tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => { if (tab !== t.id) { sfx('click'); setTab(t.id); } }}
          >
            <span aria-hidden>{t.icon}</span>{t.label}
          </button>
        ))}
      </div>

      <PixelCard title={cur.label.toUpperCase()} className="section-card" key={tab}>
        {tab === 'schedule' ? (
          <Schedule trip={trip} onChange={onChange} onEditCore={onEditCore} />
        ) : tab === 'memo' ? (
          <textarea
            className="px-input px-memo"
            placeholder="자유 메모 (환전, 교통카드, 맛집 후보…)"
            value={trip.memo}
            onChange={(e) => { const memo = e.target.value; onChange((t) => ({ ...t, memo })); }}
            rows={6}
          />
        ) : (
          <div className="coming">
            <ul className="coming__list">
              {preview[tab as keyof typeof preview].map((line) => (
                <li key={line}><Diamond />{line}</li>
              ))}
            </ul>
            <div className="coming__chips">
              <Chip>#STAGE{cur.stage}</Chip><Chip>#곧열려요</Chip>
            </div>
            <Sprite sprite={theme.character} scale={3} className="coming__char bob" />
          </div>
        )}
      </PixelCard>
    </>
  );
}

const preview: Record<'packing' | 'links', string[]> = {
  packing: ['체크하면 픽셀 효과!', '진행률은 HP바로', '공통 준비물 템플릿 불러오기'],
  links: ['유튜브 링크 → 바로 재생', '대표 영상 음소거 자동재생', '인스타·블로그는 링크 카드로'],
};
