import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Trip } from '../types';
import { tripRepository } from '../repository';
import { makeDemoTrip } from './seed';

const SEEDED = 'pixeltrip:v1:seeded';

interface Options {
  /** 저장이 끝날 때마다 (저장 표시용) */
  onSaved?: () => void;
  /** 저장 실패 */
  onError?: (message: string) => void;
}

export function useTrips({ onSaved, onError }: Options = {}) {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  // 항상 최신 목록을 기준으로 수정·저장하기 위한 ref (상태 업데이트 함수 안에서 저장하지 않음)
  const tripsRef = useRef<Trip[]>([]);
  const cb = useRef({ onSaved, onError });
  cb.current = { onSaved, onError };

  const commit = useCallback((next: Trip[]) => {
    tripsRef.current = next;
    setTrips(next);
  }, []);

  const persist = useCallback((job: Promise<void>) => {
    job.then(
      () => cb.current.onSaved?.(),
      (e: unknown) => cb.current.onError?.(e instanceof Error ? e.message : '저장하지 못했어요'),
    );
  }, []);

  useEffect(() => {
    (async () => {
      let list = await tripRepository.listTrips();
      if (list.length === 0 && !localStorage.getItem(SEEDED)) {
        const demo = makeDemoTrip();
        try { await tripRepository.saveTrip(demo); } catch { /* 저장 불가 환경이어도 화면은 보여 줌 */ }
        list = [demo];
      }
      try { localStorage.setItem(SEEDED, '1'); } catch { /* 무시 */ }
      const saved = await tripRepository.getActiveTripId();
      commit(list);
      setActiveIdState(list.some((t) => t.id === saved) ? saved : list[0]?.id ?? null);
      setLoaded(true);
    })();
    // 브라우저가 저장 공간을 마음대로 비우지 않도록 요청 (지원하는 브라우저에서만)
    void navigator.storage?.persist?.().catch(() => {});
  }, [commit]);

  // 다른 창에서 바뀐 내용을 바로 반영 → 오래된 창이 최신 내용을 덮어쓰지 않게
  useEffect(() => tripRepository.subscribe(async () => {
    const list = await tripRepository.listTrips();
    commit(list);
    setActiveIdState((cur) => (list.some((t) => t.id === cur) ? cur : list[0]?.id ?? null));
  }), [commit]);

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id);
    void tripRepository.setActiveTripId(id).catch(() => {});
  }, []);

  const addTrip = useCallback((trip: Trip) => {
    commit([...tripsRef.current, trip]);
    persist(tripRepository.saveTrip(trip));
    setActiveId(trip.id);
  }, [commit, persist, setActiveId]);

  /** 부분 수정 또는 함수형 수정 */
  const updateTrip = useCallback((id: string, change: Partial<Trip> | ((t: Trip) => Trip)) => {
    const cur = tripsRef.current.find((t) => t.id === id);
    if (!cur) return;
    const next: Trip = { ...(typeof change === 'function' ? change(cur) : { ...cur, ...change }), updatedAt: Date.now() };
    commit(tripsRef.current.map((t) => (t.id === id ? next : t)));
    persist(tripRepository.saveTrip(next));
  }, [commit, persist]);

  const deleteTrip = useCallback((id: string) => {
    const next = tripsRef.current.filter((t) => t.id !== id);
    commit(next);
    setActiveId(next[0]?.id ?? null);
    persist(tripRepository.deleteTrip(id));
  }, [commit, persist, setActiveId]);

  const active = useMemo(() => trips.find((t) => t.id === activeId) ?? null, [trips, activeId]);

  return { trips, active, activeId, loaded, setActiveId, addTrip, updateTrip, deleteTrip };
}
