import { useEffect, useMemo, useRef, useState } from 'react';
import type { ScheduleItem, Trip } from '../types';
import { buildTimeline, type TimelineEntry } from '../lib/timeline';
import { fmtDate, toDateStr } from '../lib/dates';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { Badge, Diamond, PixelButton } from './pixel/PixelUI';
import { Field, Modal } from './pixel/Modal';
import { useToast } from '../lib/toast';
import { useOnOpen } from '../lib/useOnOpen';

export type CoreEditRequest = { kind: 'flight' | 'stay'; id: string };

interface Props {
  trip: Trip;
  onChange: (fn: (t: Trip) => Trip) => void;
  onEditCore: (req: CoreEditRequest) => void;
}

export function Schedule({ trip, onChange, onEditCore }: Props) {
  const days = useMemo(() => buildTimeline(trip), [trip]);
  const [editing, setEditing] = useState<ScheduleItem | { date: string } | null>(null);
  const today = toDateStr(new Date());
  const todayRef = useRef<HTMLElement>(null);
  const hasToday = days.some((d) => d.date === today);

  // 여행 중이면 탭을 열 때 오늘 날짜로 스크롤
  useEffect(() => {
    if (hasToday) todayRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  }, [hasToday, trip.id]);

  const save = (item: ScheduleItem) =>
    onChange((t) => ({
      ...t,
      schedule: t.schedule.some((x) => x.id === item.id) ? t.schedule.map((x) => (x.id === item.id ? item : x)) : [...t.schedule, item],
    }));
  const remove = (id: string) => onChange((t) => ({ ...t, schedule: t.schedule.filter((x) => x.id !== id) }));

  const open = (e: TimelineEntry) => {
    sfx('open');
    if (e.kind === 'user') setEditing(e.item);
    else onEditCore({ kind: e.kind, id: e.kind === 'flight' ? e.flight.id : e.stay.id });
  };

  return (
    <div className="tl">
      <div className="tl__bar">
        <span className="tl__legend">
          <i className="tl-dot tl-dot--flight" />항공 <i className="tl-dot tl-dot--stay" />숙소 <i className="tl-dot tl-dot--user" />일정
        </span>
        <PixelButton size="sm" onClick={() => setEditing({ date: hasToday ? today : trip.startDate })}>+ 일정</PixelButton>
      </div>

      {days.length === 0 && (
        <p className="tl__empty">여행 날짜를 정하거나 일정을 추가하면<br />날짜별 타임라인이 만들어져요</p>
      )}

      {days.map((day) => {
        const isToday = day.date === today;
        const isPast = !!day.date && day.date < today;
        return (
          <section key={day.date || 'undated'} className={`tl-day ${isToday ? 'is-today' : ''} ${isPast ? 'is-past' : ''}`} ref={isToday ? todayRef : undefined}>
            <header className="tl-day__head">
              <Badge variant={isToday ? 'pink' : 'yellow'} className="tl-day__no">
                {day.date ? (day.dayNo && day.dayNo > 0 ? `DAY ${day.dayNo}` : 'DAY 0') : '날짜 미정'}
              </Badge>
              {day.date && <span className="tl-day__date">{fmtDate(day.date)}</span>}
              {isToday && <span className="tl-day__today">TODAY</span>}
              <span style={{ flex: 1 }} />
              <button type="button" className="icon-btn" aria-label={`${fmtDate(day.date)} 일정 추가`} onClick={() => { sfx('open'); setEditing({ date: day.date }); }}>+</button>
            </header>
            {day.date && (
              <p className={`tl-day__stay ${day.stayTonight ? '' : 'is-none'}`}>
                {day.stayTonight
                  ? <>🛏 오늘 묵는 곳 · <strong>{day.stayTonight.name || '숙소'}</strong></>
                  : day.date === trip.endDate ? <>🏠 오늘은 <strong>집으로 귀국!</strong></> : <>🛏 오늘 묵는 곳 · <strong>미정</strong></>}
              </p>
            )}
            {day.entries.length === 0 ? (
              <p className="tl-day__empty">아직 일정이 없어요</p>
            ) : (
              <ol className="tl-list">
                {day.entries.map((e) => <Entry key={e.id} e={e} onOpen={() => open(e)} />)}
              </ol>
            )}
          </section>
        );
      })}

      <ScheduleEditor
        open={editing !== null}
        initial={editing && 'id' in editing ? editing : null}
        defaultDate={editing && !('id' in editing) ? editing.date : ''}
        onClose={() => setEditing(null)}
        onSave={(it) => { save(it); setEditing(null); }}
        onDelete={(id) => { remove(id); setEditing(null); }}
      />
    </div>
  );
}

const ICON = { depart: '🛫', arrive: '🛬', checkin: '🔑', checkout: '🧳' } as const;

function Entry({ e, onOpen }: { e: TimelineEntry; onOpen: () => void }) {
  const auto = e.kind !== 'user';
  const title = e.kind === 'user' ? e.item.place || '(장소 없음)' : e.title;
  const detail = e.kind === 'user' ? e.item.memo : e.detail;
  const mapQ = e.kind === 'user' ? e.item.place : '';
  return (
    <li className={`tl-item tl-item--${e.kind}`}>
      <span className="tl-item__time">{e.time || '--:--'}</span>
      <span className="tl-item__mark" aria-hidden>
        {auto ? <span className="tl-item__icon">{ICON[e.event]}</span> : <Diamond />}
      </span>
      <button type="button" className="tl-item__body" onClick={onOpen}>
        <span className="tl-item__title">
          {title}
          {auto && <span className="tl-item__auto">자동</span>}
        </span>
        {detail && <span className="tl-item__detail">{detail}</span>}
      </button>
      {mapQ && (
        <a className="tl-item__map" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQ)}`} target="_blank" rel="noreferrer" aria-label={`${mapQ} 지도`}>📍</a>
      )}
    </li>
  );
}

function ScheduleEditor({ open, initial, defaultDate, onClose, onSave, onDelete }: {
  open: boolean; initial: ScheduleItem | null; defaultDate: string;
  onClose: () => void; onSave: (i: ScheduleItem) => void; onDelete: (id: string) => void;
}) {
  const [d, setD] = useState<ScheduleItem>({ id: '', date: '', time: '', place: '', memo: '' });
  const [err, setErr] = useState('');
  useOnOpen(open, initial, () => { setD(initial ?? { id: uid(), date: defaultDate, time: '', place: '', memo: '' }); setErr(''); });
  const set = (k: keyof ScheduleItem) => (ev: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setD((p) => ({ ...p, [k]: ev.target.value }));
  const submit = () => {
    if (!d.place.trim()) { setErr('장소나 할 일을 적어 주세요'); sfx('error'); return; }
    onSave({ ...d, place: d.place.trim(), memo: d.memo.trim() });
  };
  const toast = useToast();
  const dismiss = () => {
    const v = { ...d, place: d.place.trim(), memo: d.memo.trim() };
    // 장소가 비어 있으면 저장할 수 없으니 그냥 닫음 (수정 중이었다면 원래 내용 유지)
    const changed = !!v.place && (initial ? JSON.stringify(v) !== JSON.stringify(initial) : true);
    if (changed) { onSave(v); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open={open} title={initial ? '일정 수정' : '일정 추가'} onClose={dismiss}
      footer={<>
        {initial && <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('이 일정을 삭제할까요?') && onDelete(initial.id)}>삭제</PixelButton>}
        <span style={{ flex: 1 }} />
        <PixelButton variant="white" onClick={onClose}>취소</PixelButton>
        <PixelButton sound="check" onClick={submit}>저장</PixelButton>
      </>}>
      <div className="px-row2">
        <Field label="날짜"><input className="px-input" type="date" value={d.date} onChange={set('date')} /></Field>
        <Field label="시간"><input className="px-input" type="time" value={d.time} onChange={set('time')} /></Field>
      </div>
      <Field label="장소 / 할 일"><input className="px-input" value={d.place} placeholder="예) 츠키지 시장 아침 먹기" onChange={set('place')} autoFocus /></Field>
      <Field label="메모"><textarea className="px-input" rows={3} value={d.memo} placeholder="예약 시간, 가는 법, 꼭 먹을 것…" onChange={set('memo')} /></Field>
      {err && <p className="px-error">⚠ {err}</p>}
    </Modal>
  );
}
