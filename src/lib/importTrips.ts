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
