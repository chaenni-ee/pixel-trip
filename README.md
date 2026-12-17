# 픽셀 트립 (Pixel Trip)

여행지마다 테마가 바뀌는 픽셀아트 여행 계획 웹앱 (Vite + React + TypeScript).

## 실행
```bash
npm install
npm run dev        # 개발 서버 → 터미널에 나오는 주소를 폰/브라우저로 열기 (같은 와이파이: npm run dev -- --host)
npm run build      # dist/ 에 정적 빌드
npm run preview    # 빌드 결과 미리보기
```

## 구조
- `src/types.ts` — Trip 데이터 모델
- `src/repository/` — 저장소. UI는 `TripRepository` 인터페이스만 사용. 지금은 localStorage, Firebase로 옮기려면 같은 인터페이스를 구현하고 `repository/index.ts` 한 줄 교체
- `src/themes/` — 테마(팔레트·배경 일러스트·캐릭터). 새 테마는 파일 하나 추가 후 `themes/index.ts` 배열에 등록
- `src/components/pixel/` — 공통 픽셀 UI (버튼, 배지, 칩, START 카드, 스프라이트, 모달)
- `src/components/CoreCards.tsx` — 항공편·숙소 핵심 카드 (상단 고정, 폰에서 접힘, 탭하면 복사)

폰트: [Galmuri](https://github.com/quiple/galmuri) (SIL OFL 1.1). 픽셀 일러스트는 모두 코드로 직접 그린 SVG예요.
