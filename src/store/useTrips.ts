import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Trip } from '../types';
import { tripRepository } from '../repository';
import { makeDemoTrip } from './seed';

const SEEDED = 'pixeltrip:v1:seeded';

export function useTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [activeId, setActiveIdState] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      let list = await tripRepository.listTrips();
      if (list.length === 0 && !localStorage.getItem(SEEDED)) {
        const demo = makeDemoTrip();
        await tripRepository.saveTrip(demo);
        list = [demo];
      }
      localStorage.setItem(SEEDED, '1');
      const saved = await tripRepository.getActiveTripId();
      setTrips(list);
      setActiveIdState(list.some((t) => t.id === saved) ? saved : list[0]?.id ?? null);
      setLoaded(true);
    })();
  }, []);

  const setActiveId = useCallback((id: string | null) => {
    setActiveIdState(id);
    void tripRepository.setActiveTripId(id);
  }, []);

  const addTrip = useCallback((trip: Trip) => {
    setTrips((prev) => [...prev, trip]);
    void tripRepository.saveTrip(trip);
    setActiveId(trip.id);
  }, [setActiveId]);

  /** 부분 수정 또는 함수형 수정 */
  const updateTrip = useCallback((id: string, change: Partial<Trip> | ((t: Trip) => Trip)) => {
    setTrips((prev) => prev.map((t) => {
      if (t.id !== id) return t;
      const next = { ...(typeof change === 'function' ? change(t) : { ...t, ...change }), updatedAt: Date.now() };
      void tripRepository.saveTrip(next);
      return next;
    }));
  }, []);

  const deleteTrip = useCallback((id: string) => {
    setTrips((prev) => {
      const next = prev.filter((t) => t.id !== id);
      setActiveId(next[0]?.id ?? null);
      return next;
    });
    void tripRepository.deleteTrip(id);
  }, [setActiveId]);

  const active = useMemo(() => trips.find((t) => t.id === activeId) ?? null, [trips, activeId]);

  return { trips, active, activeId, loaded, setActiveId, addTrip, updateTrip, deleteTrip };
}
