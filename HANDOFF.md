# 헬퍼매치 (Helper Platform) — 프로젝트 핸드오프

> 최종 업데이트: 2026-09-07
> 담당: Sisyphus (오케스트레이션)
> 상태: **매니페스트 완성, 클러스터 기동은 설계 확정 후 진행 (보류)**

---

## 1. 프로젝트 개요

한국어 헬퍼 매칭 플랫폼 **헬퍼매치** + 별도 프로젝트인 **AI Tutor(수능 AI 과외)** 를 "하나의 서비스"로 통합하는 장기 프로젝트.

| 앱 | 위치 | 스택 | 상태 |
|----|------|------|------|
| helper-app | `/Users/robotjang/helper-app` | Next.js 16 + TS + Tailwind v4 + Prisma(미연동) | 페이지/UI 완성, 빌드 통과 |
| ai-tutor | `/Users/robotjang/Desktop/ai-tutor` | Next.js 14 FE + Express BE + MariaDB (monorepo) | 스캐폴드 + 설계 문서 수준 |

### 핵심 요구사항 (기억할 것)
- **멤버십**: 무료(열람 제한 + 위험 안내) vs 유료 ₩49,000/월
- **채팅**: 커뮤니티 밋업 내에서만 개인 채팅 가능 (개인 DM 없음)
- **자동 차단**: 불량/폭력 대화자 자동 영구 차단, 같은 전화번호 재인증 불가
- **인증**: 핸드폰(SMS) 기반만
- **헬퍼**: 일반 + 어르신(노인) 헬퍼 카테고리 포함
- **마켓**: 근접 사고팔기 + 무료나눔, 위치 기반
- **AI 과외 통합**: 홈의 "AI 과외" 카드 → `/tutor` → ai-tutor 프록시 (완료)
- UI: 전부 한국어, 모바일 우선(320-428px), Tailwind only(외부 UI 라이브러리 금지)
- 색상: 파랑 #3B82F6 / 초록 #10B981 / 주황 #F59E0B / 빨강 #EF4444

---

## 2. helper-app 완료 내역

### 페이지 (모두 빌드 통과, 20/20 라우트)
- `/` 홈 — hero, 카테고리 칩, 인기/최근 헬퍼, FAB, **AI 과외 카드**
- `/helpers` 헬퍼 목록 — 지도 placeholder(API 미연동), 필터
- `/helpers/[id]` 헬퍼 상세 — 리뷰, CTA
- `/market` 마켓 — 사고팔기/무료나눔 탭, 2열 그리드
- `/market/[id]` 상품 상세 — 판매자 정보, 비인증 경고 배너
- `/community` 밋업 목록, `/community/[id]` 밋업 상세, `/community/create` 생성
- `/community/[id]/chat` 실시간 채팅 UI (socket.io-client, 서버 미연동)
- `/auth/login`, `/auth/register` (핸드폰 인증 UI — 실제 인증 미구현)
- `/profile`, `/profile/edit`, `/profile/badges`
- `/membership` (₩49,000/월 결제 UI — 실제 결제 미연동)
- `/notifications`, `/safety`

### 컴포넌트 (`src/components/`)
`Header`, `BottomNav`, `Badge`(named export!), `RatingStars`, `SearchBar`(client), `FilterChips`(client), `HelperCard`, `ItemCard`, `MeetupCard`, `WarningBanner`

### lib (`src/lib/`)
- `mock-data.ts` — Helper/Meetup/MarketItem/ChatMessage 모의 데이터
- `moderation.ts` — 욕설/스팸 감지 + 자동 차단 로직 (인메모리, DB 미연동)
- `auth.ts` — NextAuth 옵션 (authorize는 TODO)
- `prisma.ts` — **스텁** (Prisma v8은 connect-first, DB 연동 후 완성 필요)
- `utils.ts` — cn (clsx 미설치로 자체 구현), formatPhone, formatDate

### API 라우트 (`src/app/api/`)
`helpers`, `meetups`, `market`, `auth/verify`, `chat/[roomId]/messages` — 전부 mock 데이터 반환 (TODO 주석 있음)

---

## 3. Docker + Kubernetes (완료)

### helper-app
- `Dockerfile` — Next.js 16 multi-stage standalone (node:22-alpine, non-root user)
- `next.config.ts` — `output: 'standalone'` + `/tutor/:path*` rewrite → `AI_TUTOR_ORIGIN`(기본 localhost:3100)
- `.dockerignore`, `docker-compose.yml`
- `k8s/` 6종: 00-namespace / 01-configmap / 02-deployment / 03-service / 04-ingress / 05-hpa

### ai-tutor (docker-compose → k8s 전환)
- 기존 compose: db(MariaDB 11.4) + backend(Express:3001) + frontend(nginx:80), vLLM GPU는 주석 처리
- `k8s/` 11종:
  - 00-namespace / 01-configmap / 02-secret (개발용 — 운영은 Secret Manager로)
  - 03-db-statefulset(5Gi PVC) / 04-db-service (headless)
  - 05-backend-deployment / 06-backend-service
  - 07-frontend-deployment / 08-frontend-service
  - 09-ingress
  - **10-backend-alias-service** — frontend nginx.conf가 `proxy_pass http://backend:3001` 사용하므로 `backend` DNS 별칭 제공 (중요!)

### 검증
- YAML 17개 전부 파싱 통과 (Docker Desktop K8s는 꺼져 있어 kubectl 서버 검증은 못함)
- helper-app `npm run build` 통과, `.next/standalone/server.js` 생성 확인

---

## 4. 보류 / 미완 항목

### 즉시 필요 (다음 세션 우선 순위)
1. **Docker 실빌드 검증** — Docker 데몬 꺼짐 + 호스트 메모리 105MB(8GB 중)로 보류
   → `docker build -t helper-app:latest .` 실행 필요 (메모리 확보 후)
2. **클러스터 기동** — `kubectl apply -f k8s/` 순차 적용 (README 절차 확인)
3. **Hybrid 토폴로지 확정** — 후보 3개 (README 참조):
   - A. 로컬 GPU(vLLM) + GCP CPU/DB 단일 클러스터
   - B. GKE 단일 클러스터 + GPU/CPU 노드풀
   - C. k3s 온프렘 + GKE 멀티 클러스터

### 기능 미연동 (다음 파트)
- DB (Prisma v8 connect-first — `prisma.ts` 스텁 교체)
- 실제 인증 (NextAuth + SMS), 실제 결제, socket.io 서버
- 지도 API (카카오맵 권장, API 키 필요 — 메모리 고려 시 정적 지도 이미지 권장)
- moderation.ts DB 영속화 (차단된 전화번호 재인증 방지)

### 백엔드 통합
- ai-tutor 실제 구현 (백엔드 Express + MariaDB 스키마 존재, FE 미완성)
- 통합: helper-app 홈 카드 → `/tutor` rewrite 로 연결됨 (프록시 대상 ai-tutor 기동 필요)

---

## 5. 환경 메모

- 호스트: macOS, 8GB RAM (여유 메모리 매우 부족 — 대형 빌드는 주의)
- Docker Desktop: 4GB 할당 설정, 데몬 꺼짐
- kubectl 1.36.1 / Docker 29.7.2 / Compose v5.4.0
- Prisma CLI v8 (RC) — `generate` 명령 없음, `orm`/`db` connect-first 워크플로우
- `.omo/plans/ai-tutor-design.md` — AI Tutor 전체 설계 문서 (수능 학습 엔진, BKT, 힌트 사다리 등)
- ai-tutor infra: Terraform(GCP 서울) + `infra/KOREA_ROUTING.md` + vLLM 배포 스크립트 존재

---

## 6. 재개 시 첫 단계

1. 이 문서 확인 → 보류 항목 우선순위 재검토
2. 메모리 확보 후 Docker 실빌드 → 2개 앱 이미지 완성
3. 클러스터 기동 + hybrid 토폴로지 확정
4. 기능 연동 (DB → 인증 → 결제 → 지도 → 채팅 서버)