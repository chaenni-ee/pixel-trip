import { useEffect, useState } from 'react';
import type { Flight, Stay, Trip } from '../types';
import { dayDiff, fmtDate, fmtTime, parseLocal } from '../lib/dates';
import { sfx } from '../lib/sound';
import { Badge, PixelButton, PixelCard } from './pixel/PixelUI';
import { CopyChip } from './CopyChip';
import { FlightEditor, StayEditor } from './CoreEditors';

const DIR_LABEL: Record<Flight['direction'], string> = { outbound: '가는 편', return: '오는 편', other: '이동' };
const dirOrder = { outbound: 0, other: 1, return: 2 } as const;

export const mapLink = (s: Stay) =>
  s.mapUrl || (s.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}` : '');

const isWide = () => window.matchMedia('(min-width: 760px)').matches;

interface Props {
  trip: Trip;
  onChange: (fn: (t: Trip) => Trip) => void;
  /** 일정 타임라인 등 바깥에서 "이 항공편/숙소 수정" 요청 (n: 같은 항목 재요청 구분용) */
  editRequest?: { kind: 'flight' | 'stay'; id: string; n: number } | null;
  /** 요청을 처리했으면 비우기 (안 비우면 여행 탭을 다시 열 때마다 수정 창이 또 떠요) */
  onEditRequestDone?: () => void;
}

export function CoreCards({ trip, onChange, editRequest, onEditRequestDone }: Props) {
  const [open, setOpen] = useState(isWide);
  const [editFlight, setEditFlight] = useState<Flight | 'new' | null>(null);
  const [editStay, setEditStay] = useState<Stay | 'new' | null>(null);

  // 여행지가 바뀌면 폰에서는 다시 접기
  useEffect(() => { setOpen(isWide()); }, [trip.id]);

  useEffect(() => {
    if (!editRequest) return;
    if (editRequest.kind === 'flight') setEditFlight(trip.flights.find((f) => f.id === editRequest.id) ?? null);
    else setEditStay(trip.stays.find((s) => s.id === editRequest.id) ?? null);
    onEditRequestDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editRequest]);

  const flights = [...trip.flights].sort((a, b) => dirOrder[a.direction] - dirOrder[b.direction] || a.departAt.localeCompare(b.departAt));
  const stays = [...trip.stays].sort((a, b) => (a.checkInDate + a.checkInTime).localeCompare(b.checkInDate + b.checkInTime));
  const out = flights.find((f) => f.direction === 'outbound') ?? flights[0];

  const saveFlight = (f: Flight) => onChange((t) => ({ ...t, flights: t.flights.some((x) => x.id === f.id) ? t.flights.map((x) => (x.id === f.id ? f : x)) : [...t.flights, f] }));
  const delFlight = (id: string) => onChange((t) => ({ ...t, flights: t.flights.filter((x) => x.id !== id) }));
  const saveStay = (s: Stay) => onChange((t) => ({ ...t, stays: t.stays.some((x) => x.id === s.id) ? t.stays.map((x) => (x.id === s.id ? s : x)) : [...t.stays, s] }));
  const delStay = (id: string) => onChange((t) => ({ ...t, stays: t.stays.filter((x) => x.id !== id) }));

  return (
    <div className={`core ${open ? 'is-open' : ''}`}>
      <button
        type="button"
        className="core__toggle"
        aria-expanded={open}
        onClick={() => { sfx(open ? 'click' : 'open'); setOpen(!open); }}
      >
        <Badge className="core__label">핵심 정보</Badge>
        <span className="core__summary">
          <span>✈️ {out ? `${fmtDate(out.departAt.split('T')[0], false)} ${fmtTime(out.departAt)} ${short(out.departAirport)}→${short(out.arriveAirport)}` : '항공편 없음'}</span>
          <span>🏨 {stays.length ? `${stays[0].name}${stays.length > 1 ? ` 외 ${stays.length - 1}` : ''}` : '숙소 없음'}</span>
        </span>
        <span className="core__caret" aria-hidden>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="core__cards">
          <PixelCard
            title="항공편"
            icon="✈️"
            headerVariant="sky"
            right={<PixelButton size="sm" variant="white" onClick={() => setEditFlight('new')}>+ 추가</PixelButton>}
          >
            {flights.length === 0 ? (
              <Empty text="항공편을 추가하면 여기에 탑승권처럼 보여요" onAdd={() => setEditFlight('new')} />
            ) : (
              flights.map((f) => <FlightRow key={f.id} f={f} onEdit={() => setEditFlight(f)} />)
            )}
          </PixelCard>

          {stays.length === 0 ? (
            <PixelCard title="숙소" icon="🏨" headerVariant="mint"
              right={<PixelButton size="sm" variant="white" onClick={() => setEditStay('new')}>+ 추가</PixelButton>}>
              <Empty text="숙소를 추가해 주세요" onAdd={() => setEditStay('new')} />
            </PixelCard>
          ) : (
            <>
              {stays.map((s, i) => (
                <StayCard key={s.id} s={s} index={i} total={stays.length} onEdit={() => setEditStay(s)} />
              ))}
              <button type="button" className="core-add" onClick={() => setEditStay('new')}>🏨 + 숙소 하나 더 추가</button>
            </>
          )}
        </div>
      )}

      <FlightEditor
        open={editFlight !== null}
        initial={editFlight === 'new' ? null : editFlight}
        trip={trip}
        onClose={() => setEditFlight(null)}
        onSave={(f) => { saveFlight(f); setEditFlight(null); }}
        onDelete={(id) => { delFlight(id); setEditFlight(null); }}
      />
      <StayEditor
        open={editStay !== null}
        initial={editStay === 'new' ? null : editStay}
        trip={trip}
        onClose={() => setEditStay(null)}
        onSave={(s) => { saveStay(s); setEditStay(null); }}
        onDelete={(id) => { delStay(id); setEditStay(null); }}
      />
    </div>
  );
}

const short = (airport: string) => airport.split(/\s+/)[0] || '?';

function Empty({ text, onAdd }: { text: string; onAdd: () => void }) {
  return (
    <div className="empty">
      <p>{text}</p>
      <PixelButton size="sm" onClick={onAdd}>+ 추가하기</PixelButton>
    </div>
  );
}

function FlightRow({ f, onEdit }: { f: Flight; onEdit: () => void }) {
  const dDate = f.departAt.split('T')[0];
  const aDate = f.arriveAt.split('T')[0];
  const plusDay = dDate && aDate ? dayDiff(parseLocal(dDate)!, parseLocal(aDate)!) : 0;
  return (
    <article className={`ticket ticket--${f.direction}`}>
      <div className="ticket__top">
        <span className={`px-tag px-tag--${f.direction}`}>{DIR_LABEL[f.direction]}</span>
        <strong className="ticket__no">{f.airline} {f.flightNo}</strong>
        <button type="button" className="icon-btn" onClick={onEdit} aria-label={`${DIR_LABEL[f.direction]} 수정`}>✎</button>
      </div>
      <div className="ticket__route">
        <div className="ticket__pt">
          <span className="ticket__time">{fmtTime(f.departAt)}</span>
          <span className="ticket__ap">{f.departAirport || '출발 공항'}</span>
          <span className="ticket__meta">{dDate ? fmtDate(dDate) : '-'}{f.departTerminal && ` · ${f.departTerminal}`}</span>
        </div>
        <div className="ticket__plane" aria-hidden>
          <span className="ticket__dots" />
          <span className="ticket__icon">✈</span>
          <span className="ticket__dots" />
        </div>
        <div className="ticket__pt ticket__pt--end">
          <span className="ticket__time">{fmtTime(f.arriveAt)}{plusDay > 0 && <sup>+{plusDay}</sup>}</span>
          <span className="ticket__ap">{f.arriveAirport || '도착 공항'}</span>
          <span className="ticket__meta">{aDate ? fmtDate(aDate) : '-'}{f.arriveTerminal && ` · ${f.arriveTerminal}`}</span>
        </div>
      </div>
      <div className="ticket__foot">
        <CopyChip label="예약번호" text={f.bookingRef} />
      </div>
    </article>
  );
}

function StayCard({ s, index, total, onEdit, onAdd }: { s: Stay; index: number; total: number; onEdit: () => void; onAdd?: () => void }) {
  const a = parseLocal(s.checkInDate);
  const b = parseLocal(s.checkOutDate);
  const nights = a && b ? dayDiff(a, b) : 0;
  const href = mapLink(s);
  return (
    <PixelCard
      title={total > 1 ? `숙소 ${index + 1}/${total}` : '숙소'}
      icon="🏨"
      headerVariant="mint"
      right={<>
        {onAdd && <PixelButton size="sm" variant="white" onClick={onAdd}>+ 추가</PixelButton>}
        <PixelButton size="sm" variant="white" onClick={onEdit} aria-label="숙소 수정">✎</PixelButton>
      </>}
    >
      <div className="stay">
        <div className="stay__name">
          <strong>{s.name || '이름 없는 숙소'}</strong>
          {nights > 0 ? <span className="px-tag px-tag--stay">{nights}박</span>
            : a && b && <span className="px-tag px-tag--stay">0.5박</span>}
        </div>
        <div className="stay__io">
          <div><span className="stay__k">CHECK-IN</span><span className="stay__v">{fmtDate(s.checkInDate)}</span><span className="stay__t">{s.checkInTime || '--:--'}</span></div>
          <span className="stay__arrow" aria-hidden>▶</span>
          <div><span className="stay__k">CHECK-OUT</span><span className="stay__v">{fmtDate(s.checkOutDate)}</span><span className="stay__t">{s.checkOutTime || '--:--'}</span></div>
        </div>
        <div className="stay__chips">
          <CopyChip label="주소" text={s.address} className="is-wide" />
          <CopyChip label="예약번호" text={s.bookingRef} />
          {href && (
            <a className="px-btn px-btn--sky px-btn--sm" href={href} target="_blank" rel="noreferrer">📍 지도</a>
          )}
        </div>
      </div>
    </PixelCard>
  );
}
