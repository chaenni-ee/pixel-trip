import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// base: './' → GitHub Pages(하위 경로)와 Vercel(루트) 모두에서 동작하는 상대 경로 빌드
export default defineConfig({
  base: './',
  plugins: [
    react(),
    VitePWA({
      // 'prompt': 새 버전이 배포돼도 입력 중에 저절로 새로고침하지 않음 → '업데이트' 버튼 또는 앱을 다시 열 때 적용
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: '채니리얼트립 - 여행 계획',
        short_name: '채니리얼트립',
        description: '여행지마다 테마가 바뀌는 픽셀아트 여행 계획 앱',
        lang: 'ko',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#bfeaff',
        theme_color: '#8fd8ff',
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        // 앱 화면·폰트·아이콘을 미리 저장 → 오프라인에서도 열림 (데이터는 localStorage)
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // 유튜브 썸네일: 한 번 본 건 오프라인에서도 보이게
            urlPattern: /^https:\/\/i\.ytimg\.com\//,
            handler: 'CacheFirst',
            options: {
              cacheName: 'yt-thumbs',
              expiration: { maxEntries: 200, maxAgeSeconds: 60 * 60 * 24 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
    }),
  ],
});
