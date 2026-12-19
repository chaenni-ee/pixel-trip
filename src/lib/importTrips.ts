import type { Trip } from '../types';
import { normalizeTrip } from '../repository/normalize';
import { uid } from './id';

/**
 * 정리해 받은 여행 데이터(JSON) → Trip 목록.
 * { "trips": [...] } · [...] · {...한 여행} 모두 받아요.
 * id는 전부 새로 만들어서 기존 여행과 겹치지 않게.
 */
export function parseImport(text: string): Trip[] {
  const t = text.trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '');
  const start = t.search(/[[{]/);
  if (start < 0) throw new Error('여행 데이터를 찾지 못했어요');
  let raw: unknown;
  try { raw = JSON.parse(t.slice(start)); } catch { throw new Error('글자가 잘렸거나 모양이 달라요. 전부 다시 복사해 주세요'); }
  const list = Array.isArray(raw) ? raw : raw && typeof raw === 'object' && Array.isArray((raw as { trips?: unknown }).trips) ? (raw as { trips: unknown[] }).trips : [raw];
  const now = Date.now();
  const trips = list.filter((x): x is Partial<Trip> => !!x && typeof x === 'object' && typeof (x as Trip).name === 'string')
    .map((x, i) => {
      const n = normalizeTrip({ ...x, demo: false, images: [] });
      const re = <T extends { id: string }>(l: T[]) => l.map((it) => ({ ...it, id: uid() }));
      return {
        ...n, id: uid(), createdAt: now + i, updatedAt: now + i,
        flights: re(n.flights), stays: re(n.stays), schedule: re(n.schedule), packing: re(n.packing),
        todos: re(n.todos), links: re(n.links), budget: { ...n.budget, items: re(n.budget.items) },
      };
    });
  if (!trips.length) throw new Error('여행 데이터를 찾지 못했어요');
  return trips;
}

const key = (s: string) => s.replace(/\s+/g, '').toLowerCase();
function addNew<T>(cur: T[], extra: T[], k: (x: T) => string): T[] {
  const have = new Set(cur.map(k));
  return [...cur, ...extra.filter((x) => !have.has(k(x)))];
}

/** 이름·시작일이 같은 여행이 이미 있으면 거기에 없는 것만 더하기 */
export const sameTrip = (a: Trip, b: Trip) => key(a.name) === key(b.name) && a.startDate === b.startDate;

export function mergeInto(cur: Trip, add: Trip): { trip: Trip; added: number } {
  const t: Trip = {
    ...cur,
    endDate: cur.endDate || add.endDate,
    flights: addNew(cur.flights, add.flights, (f) => `${key(f.flightNo)}|${f.departAt}`),
    stays: addNew(cur.stays, add.stays, (s) => `${key(s.name)}|${s.checkInDate}`),
    schedule: addNew(cur.schedule, add.schedule, (s) => `${s.date}|${key(s.place)}`),
    packing: addNew(cur.packing, add.packing, (p) => key(p.label)),
    todos: addNew(cur.todos, add.todos, (p) => key(p.label)),
    links: addNew(cur.links, add.links, (l) => l.url),
    memo: !add.memo || cur.memo.includes(add.memo) ? cur.memo : [cur.memo, add.memo].filter(Boolean).join('\n'),
    budget: { ...cur.budget, items: addNew(cur.budget.items, add.budget.items, (e) => `${key(e.title)}|${e.amount}`) },
  };
  const n = (x: Trip) => x.flights.length + x.stays.length + x.schedule.length + x.packing.length + x.todos.length + x.links.length + x.budget.items.length + (x.memo === cur.memo ? 0 : 1);
  const added = n(t) - (cur.flights.length + cur.stays.length + cur.schedule.length + cur.packing.length + cur.todos.length + cur.links.length + cur.budget.items.length);
  return { trip: t, added };
}
