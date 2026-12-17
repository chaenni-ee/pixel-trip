/**
 * Firebase 웹 앱 설정.
 * Firebase 콘솔 → 프로젝트 설정 → 내 앱(웹) → "SDK 설정 및 구성"의 firebaseConfig 값을 그대로 붙여 넣으세요.
 * (이 값들은 공개되어도 괜찮은 '주소' 같은 정보이고, 데이터 보호는 firestore.rules 보안 규칙이 맡아요)
 * 비어 있으면 로그인 기능이 숨겨지고, 지금처럼 이 기기에만 저장돼요.
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyAzJoAFCgYl3CKpfY5zoztpxw6DR2ar9hg',
  authDomain: 'chaenni-trip.firebaseapp.com',
  projectId: 'chaenni-trip',
  storageBucket: 'chaenni-trip.firebasestorage.app',
  messagingSenderId: '184169510304',
  appId: '1:184169510304:web:4154336bea89e7554ae0c5',
};

/** 개발용: VITE_FIREBASE_EMULATOR=1 이면 내 컴퓨터의 Firebase 에뮬레이터에 연결 */
const EMULATOR = import.meta.env.VITE_FIREBASE_EMULATOR === '1';

export const cloudConfig = EMULATOR
  ? {
      emulator: true,
      config: { apiKey: 'demo-key', authDomain: 'demo-pixel-trip.firebaseapp.com', projectId: 'demo-pixel-trip', appId: 'demo-app' },
    }
  : { emulator: false, config: firebaseConfig };

export const isCloudConfigured = !!(cloudConfig.config.apiKey && cloudConfig.config.projectId);
