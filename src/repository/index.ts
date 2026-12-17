import { LocalStorageTripRepository } from './LocalStorageTripRepository';
import { RepositoryHub } from './RepositoryHub';
import type { TripRepository } from './TripRepository';

/** 이 기기 저장소 (로그인 안 했을 때 + 로그인 중에는 클라우드 내용의 백업 복사본) */
export const localRepository = new LocalStorageTripRepository();

/** 화면이 쓰는 저장소. 로그인하면 cloud/ 가 Firebase 저장소로 갈아 끼운다 */
export const tripRepository = new RepositoryHub(localRepository);

export type { TripRepository };
