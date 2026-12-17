import type { TripRepository } from './TripRepository';

/**
 * 지금 쓰는 저장소(기기 저장 ↔ Firebase)를 갈아 끼우는 중계기.
 * 화면은 항상 이 hub 하나만 쓰고, 로그인 상태에 따라 실제 저장소가 바뀐다.
 * 바뀌는 순간 구독자에게 알려서 화면이 새 저장소의 데이터를 다시 읽는다.
 */
export class RepositoryHub implements TripRepository {
  private listeners = new Map<() => void, () => void>();
  constructor(private impl: TripRepository) {}

  get current() { return this.impl; }

  use(next: TripRepository) {
    if (next === this.impl) return;
    for (const [listener, unsub] of this.listeners) {
      unsub();
      this.listeners.set(listener, next.subscribe(listener));
    }
    this.impl = next;
    this.listeners.forEach((_u, l) => l());
  }

  listTrips() { return this.impl.listTrips(); }
  saveTrip(t: Parameters<TripRepository['saveTrip']>[0]) { return this.impl.saveTrip(t); }
  deleteTrip(id: string) { return this.impl.deleteTrip(id); }
  getActiveTripId() { return this.impl.getActiveTripId(); }
  setActiveTripId(id: string | null) { return this.impl.setActiveTripId(id); }
  getPackingTemplate() { return this.impl.getPackingTemplate(); }
  savePackingTemplate(items: Parameters<TripRepository['savePackingTemplate']>[0]) { return this.impl.savePackingTemplate(items); }

  subscribe(onChange: () => void) {
    this.listeners.set(onChange, this.impl.subscribe(onChange));
    return () => {
      this.listeners.get(onChange)?.();
      this.listeners.delete(onChange);
    };
  }
}
