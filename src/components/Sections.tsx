import { useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { sfx } from '../lib/sound';
import { PixelCard } from './pixel/PixelUI';
import { Schedule, type CoreEditRequest } from './Schedule';
import { Packing } from './Packing';
import { Links } from './Links';
import { Budget } from './Budget';
import { MemoImages } from './MemoImages';
import type { PackingTemplateItem } from '../types';

const TABS = [
  { id: 'schedule', label: '일정', icon: '🗓️' },
  { id: 'packing', label: '준비물', icon: '🎒' },
  { id: 'budget', label: '예산', icon: '💰' },
  { id: 'links', label: '영상·메모', icon: '📺' },
] as const;
type TabId = (typeof TABS)[number]['id'];

interface Props {
  trip: Trip;
  theme: Theme;
  onChange: (fn: (t: Trip) => Trip) => void;
  onEditCore: (req: CoreEditRequest) => void;
  template: PackingTemplateItem[];
  onSaveTemplate: (items: PackingTemplateItem[]) => void;
}

export function Sections({ trip, theme, onChange, onEditCore, template, onSaveTemplate }: Props) {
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
        ) : tab === 'packing' ? (
          <Packing trip={trip} theme={theme} template={template} onSaveTemplate={onSaveTemplate} onChange={onChange} />
        ) : tab === 'budget' ? (
          <Budget trip={trip} onChange={onChange} />
        ) : tab === 'links' ? (
          <div className="links-memo">
            <section className="memo-box">
              <h4 className="lk__h">📝 메모</h4>
              <textarea
                className="px-input px-memo"
                placeholder="자유 메모 (환전, 교통카드, 맛집 후보…)"
                value={trip.memo}
                onChange={(e) => { const memo = e.target.value; onChange((t) => ({ ...t, memo })); }}
                rows={4}
              />
              <MemoImages trip={trip} onChange={onChange} />
            </section>
            <Links trip={trip} onChange={onChange} />
          </div>
        ) : null}
      </PixelCard>
    </>
  );
}
