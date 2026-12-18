# 채니리얼트립 🧳

여행지를 추가할 때마다 그 여행지 분위기로 앱 전체가 바뀌는 픽셀아트 여행 계획 웹앱.
여행 일정, 준비물, 참고 영상·링크를 한곳에서 관리해요. 모바일(375px) 우선.

| 기능 | 내용 |
|---|---|
| 테마 | 바다·도시·눈·온천·숲 — 색 팔레트, 배경 픽셀 일러스트, 캐릭터가 한 번에 바뀜 |
| 핵심 카드 | 항공편(탑승권)·숙소 카드, 상단 고정, 폰에서는 접힘, 예약번호·주소 탭하면 복사 |
| 카운트다운 | D-N → 출발 24시간 전 강조 → 여행 중 “N일차 · 오늘 일정 · 다음 이동까지” |
| 일정 | 날짜별 타임라인, 항공·숙소 자동 반영(분홍/민트), 날짜마다 “오늘 묵는 곳” |
| 준비물 | 분류별 체크리스트, HP바, 체크 픽셀 효과, 공통 템플릿 |
| 영상·링크 | 유튜브 화면 안 재생, 대표 영상 음소거 자동재생·연속재생, 링크 카드·메모 |
| PWA | 홈 화면에 추가하면 앱처럼 실행, 오프라인에서도 마지막 저장 내용 표시 |

## 실행
```bash
npm install
npm run dev            # 개발 서버 (같은 와이파이의 폰에서 보려면: npm run dev -- --host)
npm run build          # dist/ 에 정적 빌드
npm run preview        # 빌드 결과 미리보기 (서비스워커·오프라인은 여기서 확인)
```

## 배포
빌드 결과는 상대 경로(`base: './'`)라서 어느 주소에 올려도 동작해요.

**GitHub Pages**
1. 이 폴더를 GitHub 저장소의 `main` 브랜치에 push
2. 저장소 **Settings → Pages → Source** 를 **GitHub Actions** 로 선택
3. 이후 push 할 때마다 `.github/workflows/deploy.yml` 이 자동 배포 → `https://<아이디>.github.io/<저장소>/`

**Vercel**
- vercel.com 에서 저장소를 Import → 설정 그대로 Deploy (`vercel.json` 포함)

## 홈 화면에 추가
- iPhone(Safari): 공유 버튼 → **홈 화면에 추가**
- Android(Chrome): 메뉴 → **앱 설치** 또는 **홈 화면에 추가**

한 번 열어 두면 앱 화면·폰트가 저장되어 비행기 모드에서도 열려요. 데이터는 기기(localStorage)에 저장돼요.
(유튜브 영상 재생은 인터넷이 필요해요.)

## 구조
```
src/
  types.ts                 Trip 데이터 모델
  repository/              저장소 — UI는 TripRepository 인터페이스만 사용
  themes/                  테마(팔레트·배경 일러스트·캐릭터)
  components/pixel/        공통 픽셀 UI (버튼, 배지, 칩, START 카드, 스프라이트, 모달)
  components/              CoreCards, Schedule, Packing, Links, HeroVideo …
  lib/                     날짜·카운트다운·타임라인·유튜브·효과음·PWA
```

### 테마 추가
`src/themes/sea.tsx` 를 복사해 id·팔레트·캐릭터(문자 그리드)·scene 을 바꾸고 `src/themes/index.ts` 배열에 넣으면 끝.

### Firebase로 옮기기
`TripRepository` 인터페이스(여행 목록·저장·삭제·현재 여행·준비물 템플릿)를 구현한
`FirebaseTripRepository` 를 만들고 `src/repository/index.ts` 의 한 줄만 바꾸면 돼요.

## 라이선스 메모
- 폰트: [Galmuri](https://github.com/quiple/galmuri) — SIL Open Font License 1.1
- 픽셀 일러스트·캐릭터·아이콘은 모두 이 프로젝트에서 코드로 직접 그린 것

## ☁ Firebase 동기화

1. `src/cloud/config.ts`의 `firebaseConfig`에 Firebase 웹 앱 설정값을 넣으면 상단에 ☁ 로그인 버튼이 생겨요 (비어 있으면 숨김, 기기 저장만).
2. Firebase 콘솔에서 Authentication(Google, 이메일/비밀번호)과 Firestore를 켜고, `firestore.rules` 내용을 보안 규칙에 붙여 넣어요.
3. 데이터 위치: `users/{uid}/trips/{여행id}`, `users/{uid}/meta/packingTemplate`, 메모 사진 `users/{uid}/images/{사진id}` (기기에는 IndexedDB `pixeltrip-images`). 처음 로그인하면 이 기기의 여행이 자동으로 올라가요.
4. 로컬 테스트: `VITE_FIREBASE_EMULATOR=1 npm run dev` + `firebase emulators:start --project demo-pixel-trip`.
