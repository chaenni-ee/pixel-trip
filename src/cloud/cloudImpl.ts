// Firebase를 실제로 쓰는 부분 — 무거워서 cloud.ts 가 필요할 때만 동적으로 불러온다
import { initializeApp } from 'firebase/app';
import {
  connectAuthEmulator, createUserWithEmailAndPassword, getAuth, GoogleAuthProvider, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, type Auth, type User,
} from 'firebase/auth';
import {
  connectFirestoreEmulator, deleteDoc, doc, getDoc, initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  setDoc, type Firestore,
} from 'firebase/firestore';
import { localGet, setCloudImages } from '../repository/imageStore';
import { cloudConfig } from './config';
import { FirebaseTripRepository } from '../repository/FirebaseTripRepository';
import { localRepository, tripRepository } from '../repository';
import type { Trip } from '../types';

let auth: Auth;
let current: FirebaseTripRepository | null = null;

export interface BootCallbacks {
  onUser: (user: { uid: string; email: string | null; name: string | null } | null, uploaded?: number) => void;
  onError: (message: string) => void;
}

export function boot(cb: BootCallbacks) {
  const app = initializeApp(cloudConfig.config);
  auth = getAuth(app);
  auth.languageCode = 'ko';
  const db = initializeFirestore(app, {
    ignoreUndefinedProperties: true,
    // 오프라인 캐시: 인터넷이 없어도 읽고 쓸 수 있고, 연결되면 자동 동기화. 여러 탭도 함께 사용
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  });
  if (cloudConfig.emulator) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  onAuthStateChanged(auth, async (user: User | null) => {
    current?.dispose();
    current = null;
    if (!user) {
      setCloudImages(null);
      tripRepository.use(localRepository);
      cb.onUser(null);
      return;
    }
    const repo = new FirebaseTripRepository(db, user.uid, localRepository, cb.onError);
    current = repo;
    setCloudImages(imageBackend(db, user.uid));
    let uploaded = 0;
    try {
      uploaded = await mergeLocalIntoCloud(repo);
    } catch (e) {
      cb.onError(e instanceof Error ? e.message : '이 기기 데이터를 올리지 못했어요');
    }
    if (current !== repo) return; // 그사이 로그아웃함
    tripRepository.use(repo);
    cb.onUser({ uid: user.uid, email: user.email, name: user.displayName }, uploaded);
  });
}

function imageBackend(db: Firestore, uid: string) {
  const ref = (id: string) => doc(db, 'users', uid, 'images', id);
  // 오프라인이면 기기 캐시에 먼저 쓰고 연결되면 올라가므로, 서버 확인을 오래 기다리지 않는다
  const quick = (p: Promise<unknown>) => Promise.race([p, new Promise((r) => setTimeout(r, 1500))]).then(() => undefined);
  return {
    put: (id: string, tripId: string, data: string) => quick(setDoc(ref(id), { data, tripId, at: Date.now() })),
    get: async (id: string) => {
      const s = await getDoc(ref(id));
      return s.exists() ? ((s.data().data as string) ?? null) : null;
    },
    del: (id: string) => quick(deleteDoc(ref(id))),
  };
}

/** 손대지 않은 예시 여행(첫 실행 때 자동으로 들어간 '도쿄')은 올리지 않는다 */
const isUntouchedDemo = (t: Trip) =>
  t.updatedAt === t.createdAt && (t.demo === true || t.flights.some((f) => f.flightNo === 'PX701'));

/**
 * 처음 로그인할 때 이 기기에만 있던 여행을 클라우드에 합친다.
 * 같은 여행이 양쪽에 있으면 더 최근에 고친 쪽을 남긴다.
 */
async function mergeLocalIntoCloud(repo: FirebaseTripRepository) {
  const [cloudTrips, localTrips, cloudTpl, localTpl] = await Promise.all([
    repo.listTrips(), localRepository.listTrips(), repo.getPackingTemplate(), localRepository.getPackingTemplate(),
  ]);
  const byId = new Map(cloudTrips.map((t) => [t.id, t]));
  const upload = localTrips.filter((t) => {
    const c = byId.get(t.id);
    return c ? c.updatedAt < t.updatedAt : !isUntouchedDemo(t);
  });
  await Promise.all(upload.map((t) => repo.saveTrip(t)));
  // 올린 여행에 붙은 사진도 함께 올린다
  const imgs = upload.flatMap((t) => (t.images ?? []).map((im) => ({ id: im.id, tripId: t.id })));
  await Promise.all(imgs.map(async ({ id, tripId }) => {
    const data = await localGet(id);
    if (data) await setDoc(doc(repo.firestore, 'users', repo.userId, 'images', id), { data, tripId, at: Date.now() });
  }));
  if (!cloudTpl && localTpl) await repo.savePackingTemplate(localTpl);
  return upload.filter((t) => !byId.has(t.id)).length;
}

export async function signInGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  await signInWithPopup(auth, provider);
}
export const signInEmail = (email: string, pw: string) => signInWithEmailAndPassword(auth, email, pw).then(() => undefined);
export const signUpEmail = (email: string, pw: string) => createUserWithEmailAndPassword(auth, email, pw).then(() => undefined);
export const resetPassword = (email: string) => sendPasswordResetEmail(auth, email);
export const logout = () => signOut(auth);
