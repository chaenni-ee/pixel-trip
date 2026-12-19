import type { Trip } from '../types';
import { uid } from '../lib/id';
import { toDateStr } from '../lib/dates';
import { DEFAULT_TEMPLATE, mergeTemplate } from '../lib/packing';

/** 첫 실행 때만 보여 주는 예시 여행 (삭제 가능) */
export function makeDemoTrip(): Trip {
  const base = new Date();
  const d = (n: number) => { const x = new Date(base); x.setDate(x.getDate() + n); return toDateStr(x); };
  const now = Date.now();
  return {
    id: uid(),
    name: '도쿄',
    startDate: d(12),
    endDate: d(16),
    themeId: 'city',
    flights: [
      { id: uid(), direction: 'outbound', airline: '픽셀항공', flightNo: 'PX701', departAt: `${d(12)}T08:30`, departAirport: 'ICN 인천', departTerminal: 'T1',
        arriveAt: `${d(12)}T10:50`, arriveAirport: 'NRT 나리타', arriveTerminal: 'T2', bookingRef: 'ABC123' },
      { id: uid(), direction: 'return', airline: '픽셀항공', flightNo: 'PX702', departAt: `${d(16)}T18:20`, departAirport: 'NRT 나리타', departTerminal: 'T2',
        arriveAt: `${d(16)}T21:00`, arriveAirport: 'ICN 인천', arriveTerminal: 'T1', bookingRef: 'ABC123' },
    ],
    stays: [
      { id: uid(), name: '시부야 픽셀 호텔', checkInDate: d(12), checkInTime: '15:00', checkOutDate: d(14), checkOutTime: '11:00',
        address: '1-2-3 Dogenzaka, Shibuya, Tokyo', bookingRef: 'HTL-88421', mapUrl: '' },
      { id: uid(), name: '아사쿠사 료칸', checkInDate: d(14), checkInTime: '16:00', checkOutDate: d(16), checkOutTime: '10:00',
        address: '2-3-1 Asakusa, Taito, Tokyo', bookingRef: 'RK-5509', mapUrl: '' },
    ],
    schedule: [
      { id: uid(), date: d(12), time: '13:00', place: '스카이라이너로 우에노 이동', memo: '스이카 충전하기' },
      { id: uid(), date: d(12), time: '18:30', place: '시부야 스크램블 교차로', memo: '스카이 전망대 예약 19:00' },
      { id: uid(), date: d(13), time: '09:00', place: '츠키지 시장 아침', memo: '' },
      { id: uid(), date: d(13), time: '14:00', place: '하라주쿠 · 오모테산도', memo: '' },
      { id: uid(), date: d(15), time: '10:00', place: '센소지', memo: '기모노 대여 10:30' },
    ], packing: mergeTemplate([], DEFAULT_TEMPLATE)[0].map((p, i) => ({ ...p, done: i % 3 === 0 }))
    , todos: [
      { id: uid(), label: '🛡️ 여행자 보험 가입', done: true, due: d(9) },
      { id: uid(), label: '📶 eSIM 구매·설치', done: false, due: d(10), memo: '5일 무제한' },
      { id: uid(), label: '✈️ 항공 온라인 체크인', done: false, due: d(11) },
    ]
    , links: [
      { id: uid(), url: 'https://www.instagram.com/explore/tags/tokyo/', title: '#tokyo 인스타 둘러보기', memo: '사진 스팟 찾기' },
      { id: uid(), url: 'https://section.blog.naver.com/Search/Post.naver?keyword=%EB%8F%84%EC%BF%84%EC%97%AC%ED%96%89', title: '도쿄 여행 블로그 후기', memo: '료칸 후기 위주로' },
    ], memo: '', images: [],
    budget: {
      total: 1500000, people: 2, currency: 'JPY', rate: 8.32,
      items: [
        { id: uid(), title: '왕복 항공권 2명', category: 'flight', amount: 520000, cur: 'KRW' },
        { id: uid(), title: '시부야 호텔 3박', category: 'stay', amount: 48000, cur: 'LOCAL', memo: '선결제' },
        { id: uid(), title: '스카이 전망대', category: 'tour', amount: 6000, cur: 'LOCAL', planned: true, date: d(12) },
        { id: uid(), title: '스이카 충전', category: 'transport', amount: 5000, cur: 'LOCAL', planned: true, date: d(12) },
      ],
    },
    createdAt: now, updatedAt: now, demo: true,
  };
}
