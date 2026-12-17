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
export const money = (n: number, code: string) => `${n.toLocaleString('ko-KR', { maximumFractionDigits: 2 })}${curInfo(code).unit}`;

/** "12,000" "1.2만" 같은 입력을 숫자로 */
export function parseAmount(s: string): number {
  const t = s.replace(/[,\s₩원]/g, '');
  const m = t.match(/^(\d+(?:\.\d+)?)(만)?$/);
  if (!m) return NaN;
  return parseFloat(m[1]) * (m[2] ? 10000 : 1);
}

/** 총 예산을 원화로 (외화로 적었으면 지금 환율로 환산) */
export const totalKRW = (b: Budget) => (b.totalCur === 'LOCAL' && b.currency ? b.total * (b.rate || 0) : b.total);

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
  return { spent, planned, all: spent + planned, left: totalKRW(b) - spent - planned, total: totalKRW(b), cats };
}

export interface CurrencyInfo {
  code: string;
  flag: string;
  /** 나라 + 통화 이름 */
  name: string;
  /** 금액 뒤에 붙는 짧은 단위 (예: 3,000엔) */
  unit: string;
  /** 환율을 몇 단위 기준으로 말하나 (엔·동·루피아는 100) */
  per: number;
  /** 기본 환율: 1단위 = 몇 원 (RATES_DATE 기준 대략값) */
  rate: number;
}

/** 기본 환율 기준일 (일일 환율 데이터 + ECB 기준환율로 확인한 대략값) */
export const RATES_DATE = '2026.12.17';

export const CURRENCIES: CurrencyInfo[] = [
  { code: 'JPY', flag: '🇯🇵', name: '일본 엔', unit: '엔', per: 100, rate: 8.32 },
  { code: 'USD', flag: '🇺🇸', name: '미국 달러', unit: '달러', per: 1, rate: 1349 },
  { code: 'EUR', flag: '🇪🇺', name: '유럽 유로', unit: '유로', per: 1, rate: 1441 },
  { code: 'CNY', flag: '🇨🇳', name: '중국 위안', unit: '위안', per: 1, rate: 200.9 },
  { code: 'TWD', flag: '🇹🇼', name: '대만 달러', unit: '대만달러', per: 1, rate: 40.8 },
  { code: 'HKD', flag: '🇭🇰', name: '홍콩 달러', unit: '홍콩달러', per: 1, rate: 172.2 },
  { code: 'THB', flag: '🇹🇭', name: '태국 바트', unit: '바트', per: 1, rate: 39.5 },
  { code: 'VND', flag: '🇻🇳', name: '베트남 동', unit: '동', per: 100, rate: 0.0515 },
  { code: 'PHP', flag: '🇵🇭', name: '필리핀 페소', unit: '페소', per: 1, rate: 21.0 },
  { code: 'SGD', flag: '🇸🇬', name: '싱가포르 달러', unit: '싱가포르달러', per: 1, rate: 1034 },
  { code: 'MYR', flag: '🇲🇾', name: '말레이시아 링깃', unit: '링깃', per: 1, rate: 322 },
  { code: 'IDR', flag: '🇮🇩', name: '인도네시아 루피아', unit: '루피아', per: 100, rate: 0.0732 },
  { code: 'GBP', flag: '🇬🇧', name: '영국 파운드', unit: '파운드', per: 1, rate: 1723 },
  { code: 'CHF', flag: '🇨🇭', name: '스위스 프랑', unit: '프랑', per: 1, rate: 1546 },
  { code: 'AUD', flag: '🇦🇺', name: '호주 달러', unit: '호주달러', per: 1, rate: 864 },
  { code: 'CAD', flag: '🇨🇦', name: '캐나다 달러', unit: '캐나다달러', per: 1, rate: 933 },
];

/** 목록에 없는 코드도 안전하게 */
export const curInfo = (code: string): CurrencyInfo =>
  CURRENCIES.find((c) => c.code === code) ?? { code, flag: '💱', name: code, unit: code, per: 1, rate: 0 };

/** 환율을 사람이 읽는 방식으로: "100엔 = 832원" */
export function rateText(code: string, rate: number) {
  const c = curInfo(code);
  if (!rate) return '환율 미입력';
  return `${c.per.toLocaleString('ko-KR')}${c.unit} = ${(rate * c.per).toLocaleString('ko-KR', { maximumFractionDigits: 2 })}원`;
}
