// ── 데이터 모델 (여행지 단위) ─────────────────────────────
// 날짜는 'YYYY-MM-DD', 시각은 'HH:mm', 일시는 'YYYY-MM-DDTHH:mm' (현지 시각 기준 문자열)

export type FlightDirection = 'outbound' | 'return' | 'other';

export interface Flight {
  id: string;
  direction: FlightDirection;
  airline: string;
  flightNo: string;
  departAt: string; // YYYY-MM-DDTHH:mm
  departAirport: string;
  departTerminal: string;
  arriveAt: string;
  arriveAirport: string;
  arriveTerminal: string;
  bookingRef: string;
}

export interface Stay {
  id: string;
  name: string;
  checkInDate: string;
  checkInTime: string;
  checkOutDate: string;
  checkOutTime: string;
  address: string;
  bookingRef: string;
  mapUrl: string;
}

export interface ScheduleItem {
  id: string;
  date: string;
  time: string;
  place: string;
  memo: string;
}

export interface PackingItem {
  id: string;
  label: string;
  done: boolean;
  category?: string;
}

/** 출발 전에 해야 할 일 (여행자 보험, eSIM 설치 …) */
export interface TodoItem {
  id: string;
  label: string;
  done: boolean;
  /** 기한 'YYYY-MM-DD' (없으면 언제든) */
  due?: string;
  memo?: string;
}

/** 공통 준비물 템플릿 항목 (여행지와 무관하게 저장) */
export interface PackingTemplateItem {
  label: string;
  category: string;
}

export interface LinkItem {
  id: string;
  url: string;
  title: string;
  memo: string;
  /** 대표 영상(여행지를 열면 맨 먼저 자동재생) */
  featured?: boolean;
}

export type ExpenseCategory = 'flight' | 'stay' | 'food' | 'transport' | 'tour' | 'shopping' | 'etc';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  /** KRW: 원화, LOCAL: 여행지 통화(budget.currency) */
  cur: 'KRW' | 'LOCAL';
  /** true면 아직 안 쓴 '예정' 지출 */
  planned?: boolean;
  date?: string;
  memo?: string;
}

export interface Budget {
  /** 총 예산 (totalCur 단위로 적은 그대로) */
  total: number;
  /** 총 예산을 여행지 통화로 적었으면 'LOCAL' (없으면 원화) */
  totalCur?: 'KRW' | 'LOCAL';
  people: number;
  /** 여행지 통화 코드 (예: JPY). 비우면 원화만 */
  currency: string;
  /** 여행지 통화 1단위 = 몇 원 */
  rate: number;
  items: Expense[];
}

export interface MemoImage {
  id: string;
  caption: string;
  w: number;
  h: number;
  addedAt: number;
}

export interface Trip {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  themeId: string;
  flights: Flight[];
  stays: Stay[];
  schedule: ScheduleItem[];
  packing: PackingItem[];
  todos: TodoItem[];
  links: LinkItem[];
  memo: string;
  /** 메모에 붙인 참고 사진 (사진 자체는 imageStore에) */
  images: MemoImage[];
  budget: Budget;
  createdAt: number;
  updatedAt: number;
  /** 첫 실행 때 자동으로 들어간 예시 여행 (손대지 않았으면 클라우드에 올리지 않음) */
  demo?: boolean;
}
