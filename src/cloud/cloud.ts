import { useSyncExternalStore } from 'react';
import { isCloudConfigured } from './config';

export type CloudStatus = 'disabled' | 'loading' | 'signedOut' | 'signedIn';
export interface CloudState {
  status: CloudStatus;
  email?: string | null;
  name?: string | null;
}

let state: CloudState = { status: isCloudConfigured ? 'loading' : 'disabled' };
const listeners = new Set<() => void>();
const errorListeners = new Set<(msg: string) => void>();
const uploadListeners = new Set<(n: number) => void>();
const set = (s: CloudState) => { state = s; listeners.forEach((l) => l()); };

type Impl = typeof import('./cloudImpl');
let implPromise: Promise<Impl> | null = null;

/** 앱 시작 때 한 번. 설정이 비어 있으면 아무것도 하지 않음 */
export function startCloud() {
  if (!isCloudConfigured || implPromise) return;
  implPromise = import('./cloudImpl').then((impl) => {
    impl.boot({
      onUser: (user, uploaded) => {
        set(user ? { status: 'signedIn', email: user.email, name: user.name } : { status: 'signedOut' });
        if (uploaded) uploadListeners.forEach((l) => l(uploaded));
      },
      onError: (msg) => errorListeners.forEach((l) => l(msg)),
    });
    return impl;
  }).catch((e) => {
    // 오프라인 첫 실행 등으로 Firebase 코드를 못 불러오면 기기 저장으로 계속
    implPromise = null;
    set({ status: 'signedOut' });
    throw e;
  });
}

const impl = () => implPromise ?? Promise.reject(new Error('cloud/not-started'));

export const cloud = {
  signInGoogle: () => impl().then((m) => m.signInGoogle()),
  signInEmail: (email: string, pw: string) => impl().then((m) => m.signInEmail(email, pw)),
  signUpEmail: (email: string, pw: string) => impl().then((m) => m.signUpEmail(email, pw)),
  resetPassword: (email: string) => impl().then((m) => m.resetPassword(email)),
  signOut: () => impl().then((m) => m.logout()),
};

export const onCloudError = (fn: (msg: string) => void) => { errorListeners.add(fn); return () => { errorListeners.delete(fn); }; };
export const onCloudUpload = (fn: (n: number) => void) => { uploadListeners.add(fn); return () => { uploadListeners.delete(fn); }; };

export function useCloud(): CloudState {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => state,
  );
}

/** Firebase 로그인 오류 → 이해하기 쉬운 한국어 */
export function authMessage(e: unknown): string {
  const code = (e as { code?: string })?.code ?? '';
  const map: Record<string, string> = {
    'auth/invalid-email': '이메일 주소 형식을 확인해 주세요',
    'auth/missing-password': '비밀번호를 입력해 주세요',
    'auth/invalid-credential': '이메일 또는 비밀번호가 맞지 않아요',
    'auth/wrong-password': '이메일 또는 비밀번호가 맞지 않아요',
    'auth/user-not-found': '가입된 이메일이 아니에요 — "처음이에요(가입)"를 눌러 주세요',
    'auth/email-already-in-use': '이미 가입된 이메일이에요 — 로그인을 눌러 주세요',
    'auth/weak-password': '비밀번호는 6자 이상이어야 해요',
    'auth/too-many-requests': '시도가 너무 많아요. 잠시 뒤에 다시 해 주세요',
    'auth/network-request-failed': '인터넷 연결을 확인해 주세요',
    'auth/popup-closed-by-user': '로그인 창이 닫혔어요',
    'auth/cancelled-popup-request': '로그인 창이 닫혔어요',
    'auth/popup-blocked': '팝업이 막혔어요. 팝업을 허용하거나 이메일로 로그인해 주세요',
    'auth/operation-not-supported-in-this-environment': '이 화면에서는 Google 로그인이 안 돼요. 이메일로 로그인해 주세요',
    'auth/operation-not-allowed': 'Firebase 콘솔에서 이 로그인 방법을 켜 주세요',
    'auth/unauthorized-domain': 'Firebase 콘솔의 승인된 도메인에 이 사이트 주소를 추가해 주세요',
  };
  return map[code] ?? `로그인하지 못했어요${code ? ` (${code})` : ''}`;
}
