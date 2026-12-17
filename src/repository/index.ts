import { LocalStorageTripRepository } from './LocalStorageTripRepository';
import type { TripRepository } from './TripRepository';

// ↓ Firebase로 옮길 때 이 한 줄만 바꾸면 된다
export const tripRepository: TripRepository = new LocalStorageTripRepository();
export type { TripRepository };
