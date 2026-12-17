import { useState } from 'react';
import type { Budget as BudgetT, Expense, ExpenseCategory, Trip } from '../types';
import { catOf, CURRENCIES, curInfo, EXPENSE_CATS, money, parseAmount, RATES_DATE, rateText, summarize, toKRW, won } from '../lib/budget';
import { uid } from '../lib/id';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { useOnOpen } from '../lib/useOnOpen';
import { Field, Modal } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';

interface Props {
  trip: Trip;
  onChange: (fn: (t: Trip) => Trip) => void;
}

export function Budget({ trip, onChange }: Props) {
  const b = trip.budget;
  const toast = useToast();
  const setBudget = (fn: (b: BudgetT) => BudgetT) => onChange((t) => ({ ...t, budget: fn(t.budget) }));
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [cur, setCur] = useState<'KRW' | 'LOCAL'>(b.currency ? 'LOCAL' : 'KRW');
  const [cat, setCat] = useState<ExpenseCategory>('food');
  const [planned, setPlanned] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const [settings, setSettings] = useState(false);
  const [filter, setFilter] = useState<ExpenseCategory | null>(null);

  const s = summarize(b);
  const local = b.currency || '';
  const curNow = local ? cur : 'KRW';
  /** 원화 금액을 여행지 통화로 (환율이 있을 때만) */
  const inLocal = (krw: number) => (local && b.rate > 0 ? money(Math.round(krw / b.rate), local) : null);

  const add = () => {
    const n = parseAmount(amount);
    if (!(n > 0)) { sfx('error'); toast('⚠ 금액을 숫자로 적어 주세요'); return; }
    const e: Expense = {
      id: uid(), title: title.trim() || catOf(cat).label, category: cat, amount: n, cur: curNow,
      ...(planned ? { planned: true } : {}), date: today(),
    };
    setBudget((x) => ({ ...x, items: [e, ...x.items] }));
    setTitle(''); setAmount('');
    sfx('coin');
    toast(`🪙 ${e.title} ${curNow === 'LOCAL' ? money(n, local) : won(n)}`);
  };

  const hasTotal = s.total > 0;
  const pct = (v: number) => (hasTotal ? Math.min(100, (v / s.total) * 100) : 0);
  const over = hasTotal && s.all > s.total;
  const totalLocal = b.totalCur === 'LOCAL' && local;
  const list = filter ? b.items.filter((e) => e.category === filter) : b.items;

  return (
    <div className="bg">
      {/* ── 지갑 요약 ── */}
      <div className={`bg-wallet ${over ? 'is-over' : ''}`}>
        <div className="bg-wallet__top">
          <span className="bg-wallet__coin" aria-hidden />
          <div className="bg-wallet__nums">
            <span className="bg-wallet__label">{hasTotal && s.left < 0 ? '⚠ 예산 초과' : '남은 돈'}</span>
            <strong className={`bg-wallet__left ${won(s.left).length > 10 ? 'is-long' : ''}`}>{hasTotal ? won(s.left) : b.total > 0 ? '환율을 넣어 주세요' : '예산 미정'}</strong>
            {hasTotal && inLocal(s.left) && <span className="bg-wallet__local">{curInfo(local).flag} ≈ {inLocal(s.left)}</span>}
          </div>
          <PixelButton size="sm" variant="white" onClick={() => setSettings(true)} aria-label="예산 설정">⚙ 설정</PixelButton>
        </div>
        <div className="bg-bar" role="img" aria-label={`예산 ${won(s.total)} 중 ${won(s.spent)} 사용, ${won(s.planned)} 예정`}>
          <span className="bg-bar__spent" style={{ width: `${pct(s.spent)}%` }} />
          <span className="bg-bar__plan" style={{ width: `${Math.max(0, pct(s.all) - pct(s.spent))}%` }} />
          {over && <span className="bg-bar__over">OVER!</span>}
        </div>
        <dl className={`bg-stats ${[s.total, s.spent, s.planned].some((v) => won(v).length > 10) ? 'is-long' : ''}`}>
          <div><dt>예산{totalLocal ? ` (${curInfo(local).unit})` : ''}</dt>{totalLocal
            ? <><dd>{money(b.total, local)}</dd>{hasTotal && <dd className="bg-stats__local">≈ {won(s.total)}</dd>}</>
            : <><dd>{hasTotal ? won(s.total) : '-'}</dd>{hasTotal && inLocal(s.total) && <dd className="bg-stats__local">≈ {inLocal(s.total)}</dd>}</>}</div>
          <div><dt>쓴 돈</dt><dd>{won(s.spent)}</dd>{inLocal(s.spent) && <dd className="bg-stats__local">≈ {inLocal(s.spent)}</dd>}</div>
          <div><dt>예정</dt><dd>{won(s.planned)}</dd>{inLocal(s.planned) && <dd className="bg-stats__local">≈ {inLocal(s.planned)}</dd>}</div>
        </dl>
        {(b.people > 1 || local) && (
          <p className="bg-wallet__sub">
            {b.people > 1 && <>👥 {b.people}명 · 1인당 {won(s.all / b.people)}</>}
            {b.people > 1 && local && ' · '}
            {local && <>{curInfo(local).flag} {curInfo(local).name} · {rateText(local, b.rate)}</>}
          </p>
        )}
        {b.total === 0 && b.items.length === 0 && (
          <p className="bg-wallet__sub">⚙ 설정에서 총 예산과 여행지 통화를 정해 보세요</p>
        )}
      </div>

      {/* ── 분류별 ── */}
      {s.cats.length > 0 && (
        <div className="bg-cats">
          <div className="bg-stack" aria-hidden>
            {s.cats.map((c) => <span key={c.id} style={{ flex: c.value, background: c.color }} />)}
          </div>
          <ul className="bg-catlist">
            {s.cats.map((c) => (
              <li key={c.id}>
                <button type="button" className={`bg-catchip ${filter === c.id ? 'is-on' : ''}`} aria-pressed={filter === c.id}
                  onClick={() => { sfx('click'); setFilter(filter === c.id ? null : c.id); }}>
                  <i style={{ background: c.color }} aria-hidden />{c.icon} {c.label}
                  <b>{won(c.value)}</b><small>{Math.round((c.value / s.all) * 100)}%</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ── 빠른 입력 ── */}
      <form className="bg-add" noValidate onSubmit={(e) => { e.preventDefault(); add(); }}>
        <div className="bg-add__cats" role="radiogroup" aria-label="분류">
          {EXPENSE_CATS.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} title={c.label}
              className={`bg-cat ${cat === c.id ? 'is-on' : ''}`} onClick={() => { sfx('click'); setCat(c.id); }}>
              <span aria-hidden>{c.icon}</span><small>{c.label}</small>
            </button>
          ))}
        </div>
        <input className="px-input" value={title} maxLength={30} onChange={(e) => setTitle(e.target.value)} placeholder={`어디에 썼어요? (예: ${catEx(cat)})`} aria-label="내용" />
        <div className="bg-add__row">
          {local && (
            <button type="button" className="bg-cur" onClick={() => { sfx('click'); setCur(curNow === 'KRW' ? 'LOCAL' : 'KRW'); }}
              aria-label={`통화 바꾸기 (지금 ${curNow === 'KRW' ? '원화' : curInfo(local).name})`}>
              {curNow === 'KRW' ? <><span aria-hidden>🇰🇷</span>원</> : <><span aria-hidden>{curInfo(local).flag}</span>{curInfo(local).unit}</>}
              <small aria-hidden>⇄</small>
            </button>
          )}
          <input className="px-input bg-add__amt" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)}
            placeholder={curNow === 'KRW' ? '금액 (원)' : `금액 (${curInfo(local).unit})`} aria-label="금액" />
          <PixelButton type="submit" size="sm" sound={false}>＋ 기록</PixelButton>
        </div>
        <div className="bg-add__foot">
          <label className="bg-plan"><input type="checkbox" checked={planned} onChange={(e) => setPlanned(e.target.checked)} /> 아직 안 쓴 예정 지출</label>
          {curNow === 'LOCAL' && b.rate > 0 && parseAmount(amount) > 0 && <span className="bg-conv">≈ {won(parseAmount(amount) * b.rate)}</span>}
        </div>
      </form>

      {/* ── 지출 목록 ── */}
      {b.items.length === 0 ? (
        <p className="empty">아직 기록이 없어요<br />쓴 돈을 적으면 코인이 쌓여요 🪙</p>
      ) : (
        <section>
          <h4 className="lk__h">🧾 {filter ? `${catOf(filter).label} 지출` : '지출 기록'} <span>{list.length}</span>
            {filter && <button type="button" className="bg-clear" onClick={() => setFilter(null)}>전체 보기</button>}
          </h4>
          <ul className="bg-list">
            {list.map((e) => {
              const c = catOf(e.category);
              return (
                <li key={e.id}>
                  <button type="button" className={`bg-item ${e.planned ? 'is-plan' : ''}`} onClick={() => { sfx('open'); setEditing(e); }}>
                    <span className="bg-item__icon" style={{ background: c.color }} aria-hidden>{c.icon}</span>
                    <span className="bg-item__text">
                      <strong>{e.title}</strong>
                      <small>{e.planned ? '⏳ 예정 · ' : ''}{c.label}{e.date ? ` · ${e.date.slice(5).replace('-', '.')}` : ''}{e.memo ? ` · ${e.memo}` : ''}</small>
                    </span>
                    <span className="bg-item__amt">
                      {e.cur === 'LOCAL' ? <>{money(e.amount, local || '?')}<small>{b.rate ? won(toKRW(e, b)) : '환율 미입력'}</small></> : won(e.amount)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <BudgetSettings open={settings} budget={b} onClose={() => setSettings(false)}
        onSave={(p) => {
          const moved = p.currency !== b.currency ? b.items.filter((e) => e.cur === 'LOCAL').length : 0;
          setBudget((x) => {
            if (p.currency === x.currency) return { ...x, ...p };
            // (통화가 바뀌면 이전 통화로 적은 지출은 아래에서 원화로 환산)
            // 통화를 바꾸면, 이전 통화로 적은 지출은 이전 환율로 원화로 바꿔 값이 그대로 남게
            const items = x.items.map((e): Expense => {
              if (e.cur !== 'LOCAL') return e;
              const orig = money(e.amount, x.currency || '?');
              return { ...e, cur: 'KRW', amount: Math.round(e.amount * (x.rate || 0)), memo: e.memo ? `${orig} · ${e.memo}` : orig };
            });
            return { ...x, ...p, items };
          });
          if (moved) toast(`💱 이전 통화로 적은 지출 ${moved}개는 원화로 바꿔 두었어요`);
          setCur(p.currency ? 'LOCAL' : 'KRW');
          setSettings(false);
        }} />
      <ExpenseEditor item={editing} local={local} onClose={() => setEditing(null)}
        onSave={(it) => { setBudget((x) => ({ ...x, items: x.items.map((y) => (y.id === it.id ? it : y)) })); setEditing(null); }}
        onDelete={(id) => { setBudget((x) => ({ ...x, items: x.items.filter((y) => y.id !== id) })); setEditing(null); }} />
    </div>
  );
}

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const catEx = (c: ExpenseCategory) =>
  ({ flight: '왕복 항공권', stay: '호텔 2박', food: '라멘', transport: '지하철 1일권', tour: '전망대 입장', shopping: '기념품', etc: '유심' })[c];

type SettingsPatch = Pick<BudgetT, 'total' | 'totalCur' | 'people' | 'currency' | 'rate'>;

function BudgetSettings({ open, budget, onClose, onSave }: {
  open: boolean; budget: BudgetT; onClose: () => void; onSave: (p: SettingsPatch) => void;
}) {
  const toast = useToast();
  /** 환율 입력칸은 '100엔 = ?원'처럼 per 단위로 */
  const shown = (code: string, rate: number) => (rate ? String(+(rate * curInfo(code).per).toFixed(4)) : '');
  const init = () => ({
    total: budget.total ? String(budget.total) : '', totalCur: (budget.totalCur === 'LOCAL' && budget.currency ? 'LOCAL' : 'KRW') as 'KRW' | 'LOCAL',
    people: String(budget.people || 1),
    currency: budget.currency, rate: shown(budget.currency, budget.rate),
  });
  const [d, setD] = useState(init);
  useOnOpen(open, null, () => setD(init()));
  const info = d.currency ? curInfo(d.currency) : null;
  const build = (): SettingsPatch | null => {
    const total = d.total.trim() ? parseAmount(d.total) : 0;
    const shownRate = d.rate.trim() ? parseAmount(d.rate) : 0;
    const people = Math.max(1, Math.min(99, parseInt(d.people, 10) || 1));
    if (Number.isNaN(total) || Number.isNaN(shownRate)) return null;
    const rate = info ? shownRate / info.per : 0;
    return { total, totalCur: d.currency ? d.totalCur : 'KRW', people, currency: d.currency, rate: d.currency ? rate : 0 };
  };
  const pick = (code: string) => {
    sfx('click');
    const c = curInfo(code);
    // 통화를 바꾸면 그 통화의 기본 환율을 바로 채워요 (아래에서 고칠 수 있어요)
    setD({ ...d, currency: code, rate: code === budget.currency && budget.rate ? shown(code, budget.rate) : shown(code, c.rate) });
  };
  const changed = (p: SettingsPatch) => p.total !== budget.total || p.totalCur !== (budget.totalCur ?? 'KRW') || p.people !== budget.people || p.currency !== budget.currency || Math.abs(p.rate - budget.rate) > 1e-9;
  const save = () => { const p = build(); if (!p) { sfx('error'); toast('⚠ 숫자를 확인해 주세요'); return; } onSave(p); };
  const dismiss = () => { const p = build(); if (p && changed(p)) { onSave(p); toast('💾 닫으면서 자동 저장했어요'); } else onClose(); };
  const defShown = info ? shown(info.code, info.rate) : '';
  return (
    <Modal open={open} title="💰 예산 설정" onClose={dismiss}
      footer={<><span style={{ flex: 1 }} /><PixelButton variant="white" onClick={onClose}>취소</PixelButton><PixelButton sound="check" onClick={save}>저장</PixelButton></>}>
      <Field label="여행지 통화" hint="고르면 기본 환율이 바로 들어가요">
        <div className="bg-curs" role="radiogroup" aria-label="여행지 통화">
          <button type="button" role="radio" aria-checked={!d.currency} className={`bg-curchip ${!d.currency ? 'is-on' : ''}`}
            onClick={() => { sfx('click'); setD({ ...d, currency: '', rate: '', totalCur: 'KRW' }); }}>
            <span className="bg-curchip__flag" aria-hidden>🇰🇷</span><span className="bg-curchip__name">원화만</span><small>KRW</small>
          </button>
          {CURRENCIES.map((c) => (
            <button key={c.code} type="button" role="radio" aria-checked={d.currency === c.code}
              className={`bg-curchip ${d.currency === c.code ? 'is-on' : ''}`} onClick={() => pick(c.code)}>
              <span className="bg-curchip__flag" aria-hidden>{c.flag}</span><span className="bg-curchip__name">{c.name}</span><small>{c.code}</small>
            </button>
          ))}
        </div>
      </Field>
      {d.currency !== budget.currency && budget.currency && budget.items.some((e) => e.cur === 'LOCAL') && (
        <p className="bg-warn">⚠ {curInfo(budget.currency).unit}(으)로 적은 지출 {budget.items.filter((e) => e.cur === 'LOCAL').length}개는 저장할 때 지금 환율({rateText(budget.currency, budget.rate)})로 원화로 바꿔 둘게요</p>
      )}
      {info && (
        <div className="bg-rate">
          <p className="bg-rate__title">{info.flag} {info.name} 환율</p>
          <div className="bg-rate__row">
            <span>{info.per.toLocaleString('ko-KR')}{info.unit} =</span>
            <input className="px-input" inputMode="decimal" value={d.rate} aria-label={`${info.per}${info.unit}는 몇 원`}
              onChange={(e) => setD({ ...d, rate: e.target.value })} placeholder={defShown} />
            <span>원</span>
          </div>
          <div className="bg-rate__foot">
            <button type="button" className={`bg-rate__def ${d.rate === defShown ? 'is-on' : ''}`}
              onClick={() => { sfx('check'); setD({ ...d, rate: defShown }); }}>
              📌 기본값 {rateText(info.code, info.rate)}
            </button>
            <small>{RATES_DATE} 기준 대략값 · 환전한 실제 환율로 고쳐 쓰면 더 정확해요</small>
          </div>
        </div>
      )}
      <Field label="총 예산" hint={(() => {
        const t = parseAmount(d.total); const r = info ? parseAmount(d.rate) / info.per : 0;
        if (!info || !(t > 0) || !(r > 0)) return '예) 1500000 또는 150만';
        return d.totalCur === 'LOCAL' ? `${info.flag} ${money(t, info.code)} ≈ ${won(t * r)}` : `${won(t)} ≈ ${info.flag} ${money(Math.round(t / r), info.code)}`;
      })()}>
        <div className="bg-add__row">
          {info && (
            <div className="bg-seg" role="radiogroup" aria-label="총 예산 통화">
              <button type="button" role="radio" aria-checked={d.totalCur === 'KRW'} className={d.totalCur === 'KRW' ? 'is-on' : ''}
                onClick={() => { sfx('click'); setD({ ...d, totalCur: 'KRW' }); }}>🇰🇷 원</button>
              <button type="button" role="radio" aria-checked={d.totalCur === 'LOCAL'} className={d.totalCur === 'LOCAL' ? 'is-on' : ''}
                onClick={() => { sfx('click'); setD({ ...d, totalCur: 'LOCAL' }); }}>{info.flag} {info.unit}</button>
            </div>
          )}
          <input className="px-input bg-add__amt" inputMode="decimal" value={d.total} onChange={(e) => setD({ ...d, total: e.target.value })}
            placeholder={d.totalCur === 'LOCAL' && info ? `금액 (${info.unit})` : '금액 (원)'} aria-label="총 예산 금액" />
        </div>
      </Field>
      <Field label="함께 가는 사람 수">
        <div className="bg-people">
          <PixelButton size="sm" variant="white" onClick={() => setD({ ...d, people: String(Math.max(1, (parseInt(d.people, 10) || 1) - 1)) })} aria-label="한 명 빼기">－</PixelButton>
          <strong>{d.people}명</strong>
          <PixelButton size="sm" variant="white" onClick={() => setD({ ...d, people: String(Math.min(99, (parseInt(d.people, 10) || 1) + 1)) })} aria-label="한 명 더하기">＋</PixelButton>
        </div>
      </Field>
    </Modal>
  );
}

function ExpenseEditor({ item, local, onClose, onSave, onDelete }: {
  item: Expense | null; local: string; onClose: () => void; onSave: (e: Expense) => void; onDelete: (id: string) => void;
}) {
  const toast = useToast();
  const [d, setD] = useState<(Expense & { amt: string }) | null>(null);
  useOnOpen(!!item, item, () => setD(item ? { ...item, amt: String(item.amount) } : null));
  if (!item || !d) return null;
  const build = (): Expense | null => {
    const n = parseAmount(d.amt);
    if (!(n > 0)) return null;
    const { amt: _amt, ...rest } = d;
    const out: Expense = { ...rest, title: d.title.trim() || catOf(d.category).label, amount: n, memo: (d.memo ?? '').trim() || undefined };
    if (!out.planned) delete out.planned;
    if (!out.memo) delete out.memo;
    return out;
  };
  const save = () => { const v = build(); if (!v) { sfx('error'); toast('⚠ 금액을 숫자로 적어 주세요'); return; } onSave(v); };
  const dismiss = () => { const v = build(); if (v && JSON.stringify(v) !== JSON.stringify(item)) { onSave(v); toast('💾 닫으면서 자동 저장했어요'); } else onClose(); };
  return (
    <Modal open title="지출 수정" onClose={dismiss}
      footer={<>
        <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('이 지출을 삭제할까요?') && onDelete(d.id)}>삭제</PixelButton>
        <span style={{ flex: 1 }} />
        <PixelButton variant="white" onClick={onClose}>취소</PixelButton>
        <PixelButton sound="check" onClick={save}>저장</PixelButton>
      </>}>
      <Field label="분류">
        <div className="bg-add__cats">
          {EXPENSE_CATS.map((c) => (
            <button key={c.id} type="button" className={`bg-cat ${d.category === c.id ? 'is-on' : ''}`} aria-pressed={d.category === c.id}
              onClick={() => setD({ ...d, category: c.id })}><span aria-hidden>{c.icon}</span><small>{c.label}</small></button>
          ))}
        </div>
      </Field>
      <Field label="내용"><input className="px-input" value={d.title} maxLength={30} onChange={(e) => setD({ ...d, title: e.target.value })} /></Field>
      <Field label="금액">
        <div className="bg-add__row">
          {(local || d.cur === 'LOCAL') && (
            <button type="button" className="bg-cur" onClick={() => setD({ ...d, cur: d.cur === 'KRW' ? 'LOCAL' : 'KRW' })}>{d.cur === 'KRW' ? <><span aria-hidden>🇰🇷</span>원</> : <><span aria-hidden>{curInfo(local).flag}</span>{local ? curInfo(local).unit : '?'}</>}<small aria-hidden>⇄</small></button>
          )}
          <input className="px-input bg-add__amt" inputMode="decimal" value={d.amt} onChange={(e) => setD({ ...d, amt: e.target.value })} />
        </div>
      </Field>
      <Field label="날짜"><input className="px-input" type="date" value={d.date ?? ''} onChange={(e) => setD({ ...d, date: e.target.value || undefined })} /></Field>
      <Field label="메모"><input className="px-input" value={d.memo ?? ''} maxLength={60} placeholder="예) 카드 결제, 현금" onChange={(e) => setD({ ...d, memo: e.target.value })} /></Field>
      <label className="bg-plan"><input type="checkbox" checked={!!d.planned} onChange={(e) => setD({ ...d, planned: e.target.checked })} /> 아직 안 쓴 예정 지출</label>
    </Modal>
  );
}
