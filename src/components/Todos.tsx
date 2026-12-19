import { useState } from 'react';
import { useDoubleTap } from '../lib/useDoubleTap';
import type { TodoItem, Trip } from '../types';
import { beforeStart, dueInfo, makeTodo, norm, sortTodos, TODO_SUGGESTIONS } from '../lib/todos';
import { fmtDate, toDateStr } from '../lib/dates';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { useOnOpen } from '../lib/useOnOpen';
import { Bubble, PixelButton } from './pixel/PixelUI';
import { Field, Modal } from './pixel/Modal';
import { Sprite } from './pixel/Sprite';
import { Burst, CheckMark } from './Packing';
import type { Theme } from '../themes';

interface Props {
  trip: Trip;
  theme: Theme;
  onChange: (fn: (t: Trip) => Trip) => void;
}

export function Todos({ trip, theme, onChange }: Props) {
  const toast = useToast();
  const [label, setLabel] = useState('');
  const [due, setDue] = useState('');
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);
  const [editing, setEditing] = useState<TodoItem | null>(null);
  const [showSug, setShowSug] = useState(false);

  const items = trip.todos;
  const done = items.filter((i) => i.done).length;
  const total = items.length;
  const ratio = total ? done / total : 0;
  const clear = total > 0 && done === total;
  const setItems = (fn: (l: TodoItem[]) => TodoItem[]) => onChange((t) => ({ ...t, todos: fn(t.todos) }));

  const have = new Set(items.map((i) => norm(i.label)));
  const sugs = TODO_SUGGESTIONS.filter((s) => !have.has(norm(s.label)));

  const toggle = (it: TodoItem) => {
    const next = !it.done;
    sfx(next ? 'check' : 'click');
    if (next) {
      setBurst({ id: it.id, n: Date.now() });
      if (done + 1 === total) window.setTimeout(() => sfx('switch'), 160);
    }
    setItems((l) => l.map((x) => (x.id === it.id ? { ...x, done: next } : x)));
  };

  const add = () => {
    const v = label.trim();
    if (!v) return;
    sfx('click');
    setItems((l) => [...l, makeTodo(v, due || undefined)]);
    setLabel(''); setDue('');
  };

  /** 추천 기한이 이미 지났으면 오늘까지로 */
  const sugDue = (before: number) => {
    if (!trip.startDate) return undefined;
    const d = beforeStart(trip.startDate, before);
    const today = toDateStr(new Date());
    return d && d < today ? today : d;
  };

  const addSug = (s: (typeof TODO_SUGGESTIONS)[number]) => {
    sfx('check');
    const d = sugDue(s.before);
    setItems((l) => [...l, makeTodo(s.label, d)]);
    toast(`✅ "${s.label}" 추가${d ? ` (${fmtDate(d)}까지)` : ''}`);
  };

  const addAllSug = () => {
    sfx('check');
    setItems((l) => [...l, ...sugs.map((s) => makeTodo(s.label, sugDue(s.before)))]);
    toast(`✅ 추천 할 일 ${sugs.length}개를 넣었어요`);
    setShowSug(false);
  };

  const tap = useDoubleTap<TodoItem>(toggle, (it) => { sfx('open'); setEditing(it); });
  const list = sortTodos(items);
  const quickDue = (n: number) => (trip.startDate ? beforeStart(trip.startDate, n) : undefined);

  return (
    <div className="pk">
      <div className={`hp ${clear ? 'is-clear' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="할 일 진행률">
        <span className="hp__label">QUEST</span>
        <div className="hp__track">
          <div className={`hp__fill ${ratio < 0.34 ? 'is-low' : ratio < 0.75 ? 'is-mid' : 'is-high'}`} style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="hp__num">{done}/{total}</span>
      </div>
      {clear && (
        <div className="pk__clear">
          <Sprite sprite={theme.character} scale={3} className="bob" />
          <Bubble>QUEST CLEAR! 출발 준비 끝 ✨</Bubble>
        </div>
      )}

      <form className="td__add" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <div className="td__row">
          <input className="px-input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="해야 할 일 (예: 공항 리무진 예약)" aria-label="할 일" maxLength={50} />
          <PixelButton type="submit" size="sm" sound={false} aria-label="추가">＋</PixelButton>
        </div>
        <div className="td__due">
          <span className="td__due-label">기한</span>
          {trip.startDate && [7, 3, 1].map((n) => {
            const v = quickDue(n)!;
            return (
              <button key={n} type="button" className={`td__chip ${due === v ? 'is-on' : ''}`} aria-pressed={due === v}
                onClick={() => { sfx('click'); setDue(due === v ? '' : v); }}>D-{n}</button>
            );
          })}
          <input className="px-input td__date" type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="기한 날짜" />
        </div>
      </form>

      {sugs.length > 0 && (
        <div className="td-sug">
          <button type="button" className="td-sug__head" aria-expanded={showSug} onClick={() => { sfx('click'); setShowSug(!showSug); }}>
            💡 자주 하는 할 일 {sugs.length}개 <span aria-hidden>{showSug ? '▲' : '▼'}</span>
          </button>
          {(showSug || total === 0) && (
            <>
              <div className="td-sug__chips">
                {sugs.map((s) => (
                  <button key={s.label} type="button" className="px-chip td-sug__chip" onClick={() => addSug(s)}>＋ {s.label}</button>
                ))}
              </div>
              <PixelButton size="sm" variant="mint" onClick={addAllSug}>✅ 전부 넣기</PixelButton>
              {!trip.startDate && <p className="pk__help">여행 날짜를 정하면 기한(D-3 등)이 자동으로 붙어요</p>}
            </>
          )}
        </div>
      )}

      {total === 0 ? (
        <p className="empty">여행자 보험, eSIM 설치처럼<br />출발 전에 할 일을 적어 두세요 📝</p>
      ) : (
        <ul className="pk-list td-list">
          {list.map((it) => {
            const di = dueInfo(it.due);
            return (
              <li key={it.id} className={`pk-item ${it.done ? 'is-done' : ''}`}>
                <button type="button" className="pk-item__main" onClick={(e) => tap(it.id, it, e)} aria-pressed={it.done} title="두 번 누르면 수정">
                  <span className="pk-check" aria-hidden>
                    {it.done && <CheckMark />}
                    {burst?.id === it.id && <Burst key={burst.n} />}
                  </span>
                  <span className="td-item__text">
                    <span className="pk-item__label">{it.label}</span>
                    {(di || it.memo) && (
                      <span className="td-item__meta">
                        {di && it.due && <span className={`td-due td-due--${it.done ? 'ok' : di.tone}`}>{di.label} · {fmtDate(it.due)}</span>}
                        {it.memo && <span className="td-item__memo">{it.memo}</span>}
                      </span>
                    )}
                  </span>
                </button>
                <button type="button" className="pk-item__del" aria-label={`${it.label} 수정`} onClick={() => { sfx('open'); setEditing(it); }}>✎</button>
              </li>
            );
          })}
        </ul>
      )}

      <TodoEditor item={editing} startDate={trip.startDate} onClose={() => setEditing(null)}
        onSave={(it) => { setItems((l) => l.map((x) => (x.id === it.id ? it : x))); setEditing(null); }}
        onDelete={(id) => { setItems((l) => l.filter((x) => x.id !== id)); setEditing(null); }} />
    </div>
  );
}

function TodoEditor({ item, startDate, onClose, onSave, onDelete }: {
  item: TodoItem | null; startDate: string; onClose: () => void; onSave: (t: TodoItem) => void; onDelete: (id: string) => void;
}) {
  const toast = useToast();
  const [d, setD] = useState<TodoItem | null>(item);
  useOnOpen(!!item, item, () => setD(item));
  if (!item || !d) return null;
  const build = (): TodoItem => {
    const out: TodoItem = { ...d, label: d.label.trim() || item.label, memo: (d.memo ?? '').trim() };
    if (!out.memo) delete out.memo;
    if (!out.due) delete out.due;
    return out;
  };
  const dismiss = () => {
    const v = build();
    if (JSON.stringify(v) !== JSON.stringify(item)) { onSave(v); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open title="할 일 수정" onClose={dismiss}
      footer={<>
        <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('이 할 일을 지울까요?') && onDelete(d.id)}>삭제</PixelButton>
        <span style={{ flex: 1 }} />
        <PixelButton variant="white" onClick={onClose}>취소</PixelButton>
        <PixelButton sound="check" onClick={() => onSave(build())}>저장</PixelButton>
      </>}>
      <Field label="할 일"><input className="px-input" value={d.label} maxLength={50} onChange={(e) => setD({ ...d, label: e.target.value })} /></Field>
      <Field label="기한" hint={startDate ? '출발 며칠 전까지 할지 골라도 돼요' : undefined}>
        <div className="td__due">
          {startDate && [7, 3, 1].map((n) => {
            const v = beforeStart(startDate, n)!;
            return <button key={n} type="button" className={`td__chip ${d.due === v ? 'is-on' : ''}`} onClick={() => setD({ ...d, due: d.due === v ? undefined : v })}>D-{n}</button>;
          })}
          <input className="px-input td__date" type="date" value={d.due ?? ''} onChange={(e) => setD({ ...d, due: e.target.value || undefined })} />
        </div>
      </Field>
      <Field label="메모"><input className="px-input" value={d.memo ?? ''} maxLength={80} placeholder="예) 7일 10GB, 마이리얼트립에서" onChange={(e) => setD({ ...d, memo: e.target.value })} /></Field>
      <label className="px-check"><input type="checkbox" checked={d.done} onChange={(e) => setD({ ...d, done: e.target.checked })} /> 완료했어요</label>
    </Modal>
  );
}
