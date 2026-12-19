import type { TodoItem } from '../types';
import { dayDiff, parseLocal, toDateStr } from './dates';
import { uid } from './id';

/** 출발 전에 자주 하는 일 (before: 출발 며칠 전까지) */
export const TODO_SUGGESTIONS: { label: string; before: number }[] = [
  { label: '🛂 여권 유효기간 확인 (6개월 이상)', before: 14 },
  { label: '📝 입국 서류·비자 확인', before: 7 },
  { label: '🍽️ 맛집·투어 예약', before: 7 },
  { label: '🛡️ 여행자 보험 가입', before: 3 },
  { label: '💱 환전·트래블카드 충전', before: 3 },
  { label: '🏨 숙소 예약 다시 확인', before: 3 },
  { label: '📶 eSIM 구매·설치', before: 2 },
  { label: '✈️ 항공 온라인 체크인', before: 1 },
  { label: '🚆 공항 가는 길 정하기', before: 1 },
  { label: '📱 로밍·데이터 설정 확인', before: 1 },
];

export const norm = (s: string) => s.replace(/[\s\p{Extended_Pictographic}\uFE0F]/gu, '').toLowerCase();

/** 출발일 n일 전 날짜 */
export function beforeStart(startDate: string, n: number): string | undefined {
  const d = parseLocal(startDate);
  if (!d) return undefined;
  d.setDate(d.getDate() - n);
  return toDateStr(d);
}

export const makeTodo = (label: string, due?: string): TodoItem => ({ id: uid(), label, done: false, ...(due ? { due } : {}) });

/** 기한 표시: 남은 날짜와 상태 */
export function dueInfo(due: string | undefined, now = new Date()) {
  const d = due ? parseLocal(due) : null;
  if (!d) return null;
  const left = dayDiff(now, d);
  const label = left > 0 ? `D-${left}` : left === 0 ? '오늘까지' : `${-left}일 지남`;
  return { left, label, tone: left < 0 ? 'late' : left <= 1 ? 'soon' : 'ok' } as const;
}

/** 안 한 일 먼저, 그 안에서 기한 빠른 순(기한 없는 건 뒤로) */
export function sortTodos(list: TodoItem[]) {
  return [...list].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const da = a.due ?? '9999', db = b.due ?? '9999';
    return da < db ? -1 : da > db ? 1 : 0;
  });
}
