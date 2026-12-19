import { useState } from 'react';
import { useDoubleTap } from '../lib/useDoubleTap';
import type { PackingItem, PackingTemplateItem, Trip } from '../types';
import { CATEGORIES, catIcon, mergeTemplate, toTemplate } from '../lib/packing';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { Bubble, PixelButton } from './pixel/PixelUI';
import { Modal } from './pixel/Modal';
import { Sprite } from './pixel/Sprite';
import type { Theme } from '../themes';

interface Props {
  trip: Trip;
  theme: Theme;
  template: PackingTemplateItem[];
  onSaveTemplate: (items: PackingTemplateItem[]) => void;
  onChange: (fn: (t: Trip) => Trip) => void;
}

export function Packing({ trip, theme, template, onSaveTemplate, onChange }: Props) {
  const toast = useToast();
  const [label, setLabel] = useState('');
  const [cat, setCat] = useState<string>(CATEGORIES[0].id);
  const [onlyLeft, setOnlyLeft] = useState(false);
  const [burst, setBurst] = useState<{ id: string; n: number } | null>(null);
  const [menu, setMenu] = useState(false);

  const items = trip.packing;
  const done = items.filter((i) => i.done).length;
  const total = items.length;
  const ratio = total ? done / total : 0;
  const clear = total > 0 && done === total;

  const setItems = (fn: (list: PackingItem[]) => PackingItem[]) => onChange((t) => ({ ...t, packing: fn(t.packing) }));

  const toggle = (it: PackingItem) => {
    const next = !it.done;
    sfx(next ? 'check' : 'click');
    if (next) {
      setBurst({ id: it.id, n: Date.now() });
      if (done + 1 === total) window.setTimeout(() => sfx('switch'), 160);
    }
    setItems((l) => l.map((x) => (x.id === it.id ? { ...x, done: next } : x)));
  };

  const [editId, setEditId] = useState<string | null>(null);
  const tap = useDoubleTap<PackingItem>(toggle, (it) => { sfx('open'); setEditId(it.id); });
  const saveEdit = (id: string, lab: string, category: string) => {
    const v = lab.trim();
    setEditId(null);
    const old = items.find((x) => x.id === id);
    if (!old || !v || (v === old.label && category === (old.category ?? '기타'))) return;
    setItems((l) => l.map((x) => (x.id === id ? { ...x, label: v, category } : x)));
    toast('✏️ 고쳤어요');
  };

  const add = () => {
    const v = label.trim();
    if (!v) return;
    sfx('click');
    setItems((l) => [...l, { id: uid(), label: v, category: cat, done: false }]);
    setLabel('');
  };

  const loadTemplate = () => {
    const [list, n] = mergeTemplate(items, template);
    setItems(() => list);
    sfx(n ? 'check' : 'error');
    toast(n ? `🎒 공통 준비물 ${n}개를 불러왔어요` : '이미 모두 들어 있어요');
    setMenu(false);
  };

  const groups = CATEGORIES.map((c) => c.id as string)
    .concat([...new Set(items.map((i) => i.category ?? '기타'))].filter((c) => !CATEGORIES.some((x) => x.id === c)))
    .map((c) => ({ cat: c, list: items.filter((i) => (i.category ?? '기타') === c && (!onlyLeft || !i.done)) }))
    .filter((g) => g.list.length > 0);

  return (
    <div className="pk">
      {/* HP 바 */}
      <div className={`hp ${clear ? 'is-clear' : ''}`} role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-label="준비물 진행률">
        <span className="hp__label">HP</span>
        <div className="hp__track">
          <div className={`hp__fill ${ratio < 0.34 ? 'is-low' : ratio < 0.75 ? 'is-mid' : 'is-high'}`} style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="hp__num">{done}/{total}</span>
      </div>
      {clear && (
        <div className="pk__clear">
          <Sprite sprite={theme.character} scale={3} className="bob" />
          <Bubble>STAGE CLEAR! 짐 싸기 완료 ✨</Bubble>
        </div>
      )}

      {/* 입력 */}
      <form className="pk__add" onSubmit={(e) => { e.preventDefault(); add(); }}>
        <select className="px-input pk__cat" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="분류">
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.id}</option>)}
        </select>
        <input className="px-input" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="준비물 추가" aria-label="준비물 이름" />
        <PixelButton type="submit" size="sm" sound={false} aria-label="추가">＋</PixelButton>
      </form>

      <div className="pk__tools">
        <label className="pk__toggle">
          <input type="checkbox" checked={onlyLeft} onChange={(e) => setOnlyLeft(e.target.checked)} />
          <span>남은 것만</span>
        </label>
        <span style={{ flex: 1 }} />
        <PixelButton size="sm" variant="white" onClick={() => setMenu(true)}>📋 템플릿</PixelButton>
      </div>

      {total > 0 && <p className="pk__hint">💡 준비물을 두 번 누르면 이름·분류를 고칠 수 있어요</p>}

      {total === 0 ? (
        <div className="empty">
          <p>아직 준비물이 없어요</p>
          <PixelButton size="sm" onClick={loadTemplate}>🎒 공통 준비물 불러오기</PixelButton>
        </div>
      ) : groups.length === 0 ? (
        <p className="empty">남은 준비물이 없어요! 🎉</p>
      ) : (
        groups.map((g) => (
          <section key={g.cat} className="pk-group">
            <h4 className="pk-group__title">
              <span aria-hidden>{catIcon(g.cat)}</span>{g.cat}
              <span className="pk-group__count">{items.filter((i) => (i.category ?? '기타') === g.cat && i.done).length}/{items.filter((i) => (i.category ?? '기타') === g.cat).length}</span>
            </h4>
            <ul className="pk-list">
              {g.list.map((it) => editId === it.id ? (
                <li key={it.id} className="pk-item">
                  <ItemEdit item={it} onDone={(l, c) => saveEdit(it.id, l, c)} onCancel={() => setEditId(null)} />
                </li>
              ) : (
                <li key={it.id} className={`pk-item ${it.done ? 'is-done' : ''}`}>
                  <button type="button" className="pk-item__main" onClick={(e) => tap(it.id, it, e)} aria-pressed={it.done} title="두 번 누르면 수정">
                    <span className="pk-check" aria-hidden>
                      {it.done && <CheckMark />}
                      {burst?.id === it.id && <Burst key={burst.n} />}
                    </span>
                    <span className="pk-item__label">{it.label}</span>
                  </button>
                  <button type="button" className="pk-item__del" aria-label={`${it.label} 삭제`}
                    onClick={() => { sfx('click'); setItems((l) => l.filter((x) => x.id !== it.id)); }}>✕</button>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}

      <Modal open={menu} title="공통 준비물 템플릿" onClose={() => setMenu(false)}>
        <p className="pk__help">모든 여행에서 쓰는 기본 준비물 목록이에요. 새 여행지를 만들 때 불러올 수 있어요. (지금 {template.length}개)</p>
        <div className="pk__chips">
          {template.map((t) => <span key={t.label} className="px-chip">{catIcon(t.category)} {t.label}</span>)}
        </div>
        <div className="pk__menu">
          <PixelButton onClick={loadTemplate}>⬇ 이 여행에 불러오기</PixelButton>
          <PixelButton variant="mint" disabled={total === 0} onClick={() => {
            if (!confirm(`지금 목록(${total}개)으로 공통 템플릿을 바꿀까요?`)) return;
            onSaveTemplate(toTemplate(items)); sfx('check'); toast('📋 템플릿으로 저장했어요'); setMenu(false);
          }}>⬆ 지금 목록을 템플릿으로 저장</PixelButton>
          <PixelButton variant="white" disabled={done === 0} onClick={() => {
            setItems((l) => l.map((x) => ({ ...x, done: false }))); toast('체크를 모두 해제했어요'); setMenu(false);
          }}>↺ 체크 모두 해제</PixelButton>
        </div>
      </Modal>
    </div>
  );
}

/** 준비물 바로 고치기 (Enter·바깥 누르기 = 저장, Esc = 취소) */
function ItemEdit({ item, onDone, onCancel }: { item: PackingItem; onDone: (label: string, cat: string) => void; onCancel: () => void }) {
  const [l, setL] = useState(item.label);
  const [c, setC] = useState(item.category ?? '기타');
  const cats = CATEGORIES.some((x) => x.id === c) ? CATEGORIES.map((x) => x.id as string) : [...CATEGORIES.map((x) => x.id as string), c];
  return (
    <form className="pk-edit" onSubmit={(e) => { e.preventDefault(); onDone(l, c); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) onDone(l, c); }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.preventDefault(); onCancel(); } }}>
      <select className="px-input pk__cat" value={c} onChange={(e) => setC(e.target.value)} aria-label="분류 수정">
        {cats.map((id) => <option key={id} value={id}>{catIcon(id)} {id}</option>)}
      </select>
      <input className="px-input" value={l} autoFocus onFocus={(e) => e.target.select()} onChange={(e) => setL(e.target.value)} aria-label="준비물 이름 수정" maxLength={40} />
      <PixelButton type="submit" size="sm" sound="check" aria-label="수정 완료">✓</PixelButton>
    </form>
  );
}

/** 체크할 때 튀어나가는 픽셀 조각 */
export function Burst() {
  const dirs = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  return (
    <span className="burst" aria-hidden>
      {dirs.map(([x, y], i) => (
        <i key={i} style={{ '--x': x, '--y': y, background: i % 2 ? 'var(--pink)' : 'var(--sparkle)' } as React.CSSProperties} />
      ))}
    </span>
  );
}

/** 픽셀 체크 표시 */
export function CheckMark() {
  return (
    <svg viewBox="0 0 7 6" width="16" height="14" shapeRendering="crispEdges">
      <path d="M0 2h1v1h1v1h1V3h1V2h1V1h1V0h1v2H6v1H5v1H4v1H3v1H2V5H1V4H0z" fill="var(--ink)" />
    </svg>
  );
}
