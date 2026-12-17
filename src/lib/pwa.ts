import { registerSW } from 'virtual:pwa-register';

interface Handlers {
  onOfflineReady: () => void;
  /** 새 버전이 준비됨. apply() 를 부르면 새 버전으로 바꾸고 다시 연다 */
  onNeedRefresh: (apply: () => void) => void;
}

/**
 * 서비스워커 등록 (build/preview/배포본에서만 동작).
 * 새 버전이 나와도 입력 중인 화면을 갑자기 새로고침하지 않고, 사용자가 '업데이트'를 누를 때 바꾼다.
 * 누르지 않아도 앱을 완전히 닫았다 다시 열면 새 버전이 적용된다.
 */
export function setupPWA({ onOfflineReady, onNeedRefresh }: Handlers) {
  if (!('serviceWorker' in navigator)) return;
  const update = registerSW({
    immediate: true,
    onOfflineReady,
    onNeedRefresh: () => onNeedRefresh(() => void update(true)),
    onRegisteredSW: (_url, reg) => {
      // 오래 켜 둔 앱도 새 버전을 알 수 있게 1시간마다 확인
      if (reg) window.setInterval(() => void reg.update().catch(() => {}), 60 * 60 * 1000);
    },
  });
}
