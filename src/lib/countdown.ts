import type { Trip } from '../types';
import { dayDiff, fmtDuration, parseLocal, toDateStr } from './dates';
import { countOn } from './timeline';

export type CountdownState =
  | { phase: 'none'; label: string; sub?: string; urgent: false }
  | { phase: 'before' | 'during' | 'after'; label: string; sub?: string; urgent: boolean };

/** 여행 상태에 따른 카운트다운 문구 */
export function getCountdown(trip: Trip, now = new Date()): CountdownState {
  const outbound = [...trip.flights].filter((f) => f.direction === 'outbound' && f.departAt).sort((a, b) => a.departAt.localeCompare(b.departAt))[0];
  const ret = [...trip.flights].filter((f) => f.direction === 'return').sort((a, b) => b.departAt.localeCompare(a.departAt))[0];

  const start = outbound ? parseLocal(outbound.departAt) : parseLocal(trip.startDate);
  const end = ret?.arriveAt ? parseLocal(ret.arriveAt) : parseLocal(trip.endDate, '23:59');
  if (!start) return { phase: 'none', label: 'D-?', sub: '날짜를 정해 주세요', urgent: false };

  if (now < start) {
    const ms = start.getTime() - now.getTime();
    const days = dayDiff(now, start);
    if (outbound && ms <= 24 * 3600000) {
      return { phase: 'before', label: days === 0 ? 'D-DAY' : 'D-1', sub: `✈️ 출발까지 ${fmtDuration(ms)}`, urgent: true };
    }
    return { phase: 'before', label: days === 0 ? 'D-DAY' : `D-${days}`, sub: `출발까지 ${days}일`, urgent: days <= 3 };
  }

  if (!end || now <= end) {
    const dayN = dayDiff(start, now) + 1;
    // 다음 이동: 앞으로 남은 비행기 출발 / 체크아웃 중 가장 가까운 것
    const moves: { at: Date; label: string }[] = [];
    trip.flights.forEach((f) => {
      const at = parseLocal(f.departAt);
      if (at && at > now) moves.push({ at, label: `✈️ ${f.flightNo || '비행기'} 출발` });
    });
    trip.stays.forEach((s) => {
      const at = parseLocal(s.checkOutDate, s.checkOutTime || '11:00');
      if (at && at > now) moves.push({ at, label: `🏨 ${s.name || '숙소'} 체크아웃` });
    });
    moves.sort((a, b) => a.at.getTime() - b.at.getTime());
    const next = moves[0];
    const todayN = countOn(trip, toDateStr(now));
    const nextTxt = next ? `${next.label}까지 ${fmtDuration(next.at.getTime() - now.getTime())}` : '즐거운 여행 중!';
    const sub = todayN ? `오늘 일정 ${todayN}개 · ${nextTxt}` : nextTxt;
    return { phase: 'during', label: `여행 ${dayN}일차`, sub, urgent: !!next && next.at.getTime() - now.getTime() < 3 * 3600000 };
  }

  return { phase: 'after', label: 'CLEAR!', sub: '여행 완료 · 수고했어요', urgent: false };
}
