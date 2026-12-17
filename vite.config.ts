import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' → GitHub Pages(하위 경로)와 Vercel(루트) 모두에서 동작하는 상대 경로 빌드
export default defineConfig({
  base: './',
  plugins: [react()],
});
