import type { PackingTemplateItem, Trip } from '../types';

/**
 * 저장소 인터페이스. UI는 이 인터페이스만 알고 있다.
 * 나중에 Firebase(Firestore)로 옮길 때는 같은 인터페이스를 구현하는
 * FirebaseTripRepository 를 만들고 repository/index.ts 에서 교체하면 된다.
 * (그래서 전부 Promise 기반. 저장에 실패하면 Promise가 reject 된다)
 */
export interface TripRepository {
  listTrips(): Promise<Trip[]>;
  saveTrip(trip: Trip): Promise<void>;
  deleteTrip(id: string): Promise<void>;
  getActiveTripId(): Promise<string | null>;
  setActiveTripId(id: string | null): Promise<void>;
  /** 공통 준비물 템플릿 (없으면 null → 기본 템플릿 사용) */
  getPackingTemplate(): Promise<PackingTemplateItem[] | null>;
  savePackingTemplate(items: PackingTemplateItem[]): Promise<void>;
  /**
   * 다른 창(브라우저 탭·홈 화면 앱)에서 데이터가 바뀌면 알려 준다.
   * Firebase로 옮길 때는 onSnapshot 으로 같은 역할을 하면 된다. 반환값: 구독 해제 함수
   */
  subscribe(onChange: () => void): () => void;
}
