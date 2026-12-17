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
  links: LinkItem[];
  memo: string;
  createdAt: number;
  updatedAt: number;
  /** 첫 실행 때 자동으로 들어간 예시 여행 (손대지 않았으면 클라우드에 올리지 않음) */
  demo?: boolean;
}
