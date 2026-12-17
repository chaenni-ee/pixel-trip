import type { Trip } from '../types';

/** 저장된 데이터에 필드가 빠져 있어도(버전 차이) 안전하게 채워 넣는다 */
export function normalizeTrip(raw: Partial<Trip>): Trip {
  const now = Date.now();
  return {
    id: raw.id ?? String(now),
    name: raw.name ?? '이름 없는 여행',
    startDate: raw.startDate ?? '',
    endDate: raw.endDate ?? '',
    themeId: raw.themeId ?? 'sea',
    flights: raw.flights ?? [],
    stays: raw.stays ?? [],
    schedule: raw.schedule ?? [],
    packing: raw.packing ?? [],
    links: raw.links ?? [],
    memo: raw.memo ?? '',
    createdAt: raw.createdAt ?? now,
    updatedAt: raw.updatedAt ?? now,
    ...(raw.demo ? { demo: true } : {}),
  };
}
