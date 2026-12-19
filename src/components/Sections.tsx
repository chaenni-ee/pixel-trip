import { useState } from 'react';
import type { Trip } from '../types';
import type { Theme } from '../themes';
import { sfx } from '../lib/sound';
import { PixelCard } from './pixel/PixelUI';
import { Schedule, type CoreEditRequest } from './Schedule';
import { Packing } from './Packing';
import { Todos } from './Todos';
import { Links } from './Links';
import { Budget } from './Budget';
import { MemoImages } from './MemoImages';
import type { PackingTemplateItem } from '../types';

const TABS = [
  { id: 'schedule', label: '일정', icon: '🗓️' },
  { id: 'packing', label: '준비', icon: '🎒' },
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
          <Prep trip={trip} theme={theme} template={template} onSaveTemplate={onSaveTemplate} onChange={onChange} />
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

/** 준비 탭: 준비물(짐) / 할 일(보험·eSIM …) */
function Prep(props: { trip: Trip; theme: Theme; template: PackingTemplateItem[]; onSaveTemplate: (i: PackingTemplateItem[]) => void; onChange: (fn: (t: Trip) => Trip) => void }) {
  const [sub, setSub] = useState<'packing' | 'todos'>(() => (localStorage.getItem('pixeltrip:v1:prepTab') === 'todos' ? 'todos' : 'packing'));
  const pick = (v: 'packing' | 'todos') => { if (v !== sub) { sfx('click'); setSub(v); localStorage.setItem('pixeltrip:v1:prepTab', v); } };
  const p = props.trip.packing, t = props.trip.todos;
  const count = (l: { done: boolean }[]) => `${l.filter((x) => x.done).length}/${l.length}`;
  return (
    <div className="prep">
      <div className="prep__seg" role="tablist" aria-label="준비 종류">
        <button type="button" role="tab" aria-selected={sub === 'packing'} className={sub === 'packing' ? 'is-on' : ''} onClick={() => pick('packing')}>
          🎒 준비물 <small>{count(p)}</small>
        </button>
        <button type="button" role="tab" aria-selected={sub === 'todos'} className={sub === 'todos' ? 'is-on' : ''} onClick={() => pick('todos')}>
          ✅ 할 일 <small>{count(t)}</small>
        </button>
      </div>
      {sub === 'packing'
        ? <Packing trip={props.trip} theme={props.theme} template={props.template} onSaveTemplate={props.onSaveTemplate} onChange={props.onChange} />
        : <Todos trip={props.trip} theme={props.theme} onChange={props.onChange} />}
    </div>
  );
}
