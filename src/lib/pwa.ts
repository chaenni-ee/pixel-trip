import { registerSW } from 'virtual:pwa-register';

/** 서비스워커 등록 (개발 서버에서는 동작하지 않고, build/preview/배포본에서만) */
export function setupPWA(onOfflineReady: () => void) {
  if (!('serviceWorker' in navigator)) return;
  registerSW({
    immediate: true,
    onOfflineReady,
  });
}
