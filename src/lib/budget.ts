import type { Budget, Expense, ExpenseCategory } from '../types';

export const EXPENSE_CATS: { id: ExpenseCategory; label: string; icon: string; color: string }[] = [
  { id: 'flight', label: '항공', icon: '✈️', color: '#7ec8ff' },
  { id: 'stay', label: '숙소', icon: '🏨', color: '#b89cff' },
  { id: 'food', label: '식비', icon: '🍜', color: '#ff9d6b' },
  { id: 'transport', label: '교통', icon: '🚃', color: '#6fe0b4' },
  { id: 'tour', label: '관광', icon: '🎡', color: '#ff7eb6' },
  { id: 'shopping', label: '쇼핑', icon: '🛍️', color: '#ffd84d' },
  { id: 'etc', label: '기타', icon: '🧩', color: '#b7bad6' },
];
export const catOf = (id: ExpenseCategory) => EXPENSE_CATS.find((c) => c.id === id) ?? EXPENSE_CATS[6];

/** 지출 하나를 원화로 */
export const toKRW = (e: Expense, b: Budget) => (e.cur === 'LOCAL' ? e.amount * (b.rate || 0) : e.amount);

export const won = (n: number) => `${n < -0.5 ? '-' : ''}₩${Math.abs(Math.round(n)).toLocaleString('ko-KR')}`;
export const money = (n: number, cur: string) => `${n.toLocaleString('ko-KR', { maximumFractionDigits: 2 })} ${cur}`;

/** "12,000" "1.2만" 같은 입력을 숫자로 */
export function parseAmount(s: string): number {
  const t = s.replace(/[,\s₩원]/g, '');
  const m = t.match(/^(\d+(?:\.\d+)?)(만)?$/);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] ? 10000 : 1);
}

export function summarize(b: Budget) {
  let spent = 0, planned = 0;
  const byCat = new Map<ExpenseCategory, number>();
  for (const e of b.items) {
    const v = toKRW(e, b);
    if (e.planned) planned += v; else spent += v;
    byCat.set(e.category, (byCat.get(e.category) ?? 0) + v);
  }
  const cats = EXPENSE_CATS.filter((c) => byCat.get(c.id)).map((c) => ({ ...c, value: byCat.get(c.id)! }))
    .sort((a, b2) => b2.value - a.value);
  return { spent, planned, all: spent + planned, left: b.total - spent - planned, cats };
}

/** 자주 쓰는 통화 (코드만; 환율은 직접 입력) */
export const CURRENCIES = ['JPY', 'USD', 'EUR', 'CNY', 'TWD', 'THB', 'VND', 'PHP', 'HKD', 'SGD', 'GBP', 'AUD'];
