import type { Flight, ScheduleItem, Stay, Trip } from '../types';
import { parseLocal, toDateStr } from './dates';

/** 타임라인 한 칸. 항공·숙소 항목은 저장하지 않고 매번 계산한다(원본이 바뀌면 자동 반영) */
export type TimelineEntry =
  | { kind: 'user'; id: string; date: string; time: string; item: ScheduleItem }
  | { kind: 'flight'; id: string; date: string; time: string; flight: Flight; event: 'depart' | 'arrive'; title: string; detail: string }
  | { kind: 'stay'; id: string; date: string; time: string; stay: Stay; event: 'checkin' | 'checkout'; title: string; detail: string };

export interface TimelineDay {
  date: string;      // '' = 날짜 미정
  dayNo: number | null;
  stayTonight: Stay | null;
  entries: TimelineEntry[];
}

const split = (dt: string) => {
  const [d, t] = dt.split('T');
  return { date: d || '', time: t || '' };
};

export function flightEntries(f: Flight): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  const name = [f.airline, f.flightNo].filter(Boolean).join(' ') || '비행기';
  const dep = split(f.departAt);
  const arr = split(f.arriveAt);
  const depTitle = f.direction === 'outbound' ? '출발' : f.direction === 'return' ? '귀국편 출발' : '이동';
  const arrTitle = f.direction === 'return' ? '귀국 도착' : '도착';
  if (dep.date) out.push({
    kind: 'flight', id: `${f.id}:d`, ...dep, flight: f, event: 'depart', title: `${depTitle} · ${name}`,
    detail: `${f.departAirport || '출발 공항'}${f.departTerminal ? ` ${f.departTerminal}` : ''} → ${f.arriveAirport || '도착 공항'}`,
  });
  if (arr.date) out.push({
    kind: 'flight', id: `${f.id}:a`, ...arr, flight: f, event: 'arrive', title: `${arrTitle} · ${name}`,
    detail: `${f.arriveAirport || '도착 공항'}${f.arriveTerminal ? ` ${f.arriveTerminal}` : ''}`,
  });
  return out;
}

export function stayEntries(s: Stay): TimelineEntry[] {
  const out: TimelineEntry[] = [];
  const name = s.name || '숙소';
  if (s.checkInDate) out.push({ kind: 'stay', id: `${s.id}:in`, date: s.checkInDate, time: s.checkInTime, stay: s, event: 'checkin', title: `체크인 · ${name}`, detail: s.address });
  if (s.checkOutDate) out.push({ kind: 'stay', id: `${s.id}:out`, date: s.checkOutDate, time: s.checkOutTime, stay: s, event: 'checkout', title: `체크아웃 · ${name}`, detail: s.address });
  return out;
}

/** 그날 밤 묵는 숙소: 체크인 ≤ 날짜 < 체크아웃 */
export const stayOn = (trip: Trip, date: string) =>
  trip.stays.find((s) => s.checkInDate && s.checkOutDate && s.checkInDate <= date && date < s.checkOutDate) ?? null;

// 같은 시각이면: 체크아웃 → 항공 → 사용자 일정 → 체크인 순 (현실의 동선 순서)
const rank = (e: TimelineEntry) =>
  e.kind === 'stay' ? (e.event === 'checkout' ? 0 : 3) : e.kind === 'flight' ? 1 : 2;

export function sortEntries(list: TimelineEntry[]) {
  return list.sort((a, b) => {
    if (!a.time !== !b.time) return a.time ? -1 : 1; // 시간 미정은 맨 뒤
    return a.time.localeCompare(b.time) || rank(a) - rank(b);
  });
}

function datesBetween(a: string, b: string): string[] {
  const s = parseLocal(a);
  const e = parseLocal(b);
  if (!s || !e || e < s) return a ? [a] : [];
  const out: string[] = [];
  for (const d = new Date(s); d <= e && out.length < 120; d.setDate(d.getDate() + 1)) out.push(toDateStr(d));
  return out;
}

export function buildTimeline(trip: Trip): TimelineDay[] {
  const all: TimelineEntry[] = [
    ...trip.flights.flatMap(flightEntries),
    ...trip.stays.flatMap(stayEntries),
    ...trip.schedule.map((item): TimelineEntry => ({ kind: 'user', id: item.id, date: item.date, time: item.time, item })),
  ];

  // 여행 기간 + (기간 밖에 걸친 항목 날짜)를 모두 포함
  const dates = new Set(datesBetween(trip.startDate, trip.endDate || trip.startDate));
  all.forEach((e) => e.date && dates.add(e.date));
  const sorted = [...dates].sort();

  const start = trip.startDate || sorted[0];
  const days: TimelineDay[] = sorted.map((date) => {
    const n = start ? Math.round((parseLocal(date)!.getTime() - parseLocal(start)!.getTime()) / 86400000) + 1 : null;
    return {
      date,
      dayNo: n,
      stayTonight: stayOn(trip, date),
      entries: sortEntries(all.filter((e) => e.date === date)),
    };
  });

  const undated = all.filter((e) => !e.date);
  if (undated.length) days.push({ date: '', dayNo: null, stayTonight: null, entries: sortEntries(undated) });
  return days;
}

/** 오늘 항목 수 (카운트다운용) */
export const countOn = (trip: Trip, date: string) =>
  buildTimeline(trip).find((d) => d.date === date)?.entries.length ?? 0;
