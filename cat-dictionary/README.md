# CatDictionary · 고양이과 동물 도감

웹서버 프로그래밍 텀 프로젝트 (금오공대 컴퓨터공학과, 20231274 홍정호)

사자부터 집고양이까지 고양이과 동물 15종을 사진과 함께 보여주는 도감 웹 앱.
누구나 목록·상세를 볼 수 있고, 로그인한 사용자는 동물을 등록·수정·삭제할 수 있다.

```
[브라우저 React :5173] --Axios(JSON, Bearer JWT)--> [Spring Boot :8080] --JPA/JDBC--> [Supabase Postgres]
                                                          └--RestClient--> [Supabase Auth (로그인·가입·재발급)]
```

| 영역 | 기술 |
|---|---|
| Frontend | Vite + React 19 + TypeScript, React Router, Axios, Zustand, TanStack Query, Tailwind CSS v4 |
| Backend | Spring Boot 4.2 (Kotlin), Spring Data JPA, Spring Security + OAuth2 Resource Server(JWT), springdoc + Scalar |
| Database | Supabase (PostgreSQL, Auth) |

```
CatDictionary/
├─ README.md        이 파일
├─ supabase/cats.sql
├─ backend/         Spring Boot (IntelliJ로 열기)
└─ frontend/        React (VS Code로 열기)
```

---

## 1. 실행 순서

### ① Supabase 준비
1. Supabase Dashboard → **SQL Editor → New query** → `supabase/cats.sql` 전체를 붙여 넣고 **Run**
   - 테이블 생성 → 15마리 INSERT → 이미지 URL UPDATE가 한 번에 실행됨
   - Table Editor에서 `cats` 15행, `image_url`이 모두 `https://...`인지 확인
2. **Authentication → Sign In / Providers → Confirm email 끄기** → Save changes (회원 가입 테스트용, 끝나면 다시 켜는 것 권장)
3. 상단 **Connect → Direct → Session pooler**에서 host와 user(`postgres.~~~`) 확인
   - host가 `aws-0-ap-southeast-1.pooler.supabase.com`이 아니면 `backend/src/main/resources/application-supabase.yml`의 `url`에서 host만 바꿈 (`aws-1-...`인 경우 등)
4. Project URL(`https://~~~.supabase.co`까지만)과 **Publishable key**(`sb_publishable_...`) 확인

### ② 백엔드 (IntelliJ)
1. IntelliJ에서 `backend` 폴더 열기 → 코끼리 아이콘으로 Gradle **Sync**
2. `CatDictionaryApplication.kt` 열기 → Alt+Shift+F10 → 점 세 개 → 구성 저장 → **구성 편집 → 환경 변수** 4개 입력 (아래 2장)
3. Shift+F10으로 실행 → 로그에 `PostgreSQL JDBC Driver`로 연결되었는지 확인
4. `http://localhost:8080/scalar` 접속 → API 문서 확인

### ③ 프론트엔드 (VS Code 터미널)
```bash
cd frontend
cp .env.example .env.local   # Windows PowerShell: copy .env.example .env.local
pnpm i
pnpm dev
```
→ `http://localhost:5173` 접속

### ④ 테스트 계정 만들기
- 화면 오른쪽 위 **회원가입** → 이메일·비밀번호(6자 이상) → 로그인
- 또는 Scalar에서 `POST /api/v1/auth/signup`

---

## 2. 환경 변수

### 백엔드 (IntelliJ 실행 구성 → 환경 변수)
| 이름 | 값 | 어디서 |
|---|---|---|
| `SUPABASE_DB_USERNAME` | `postgres.~~~~~~` | Connect → Session pooler의 user |
| `SUPABASE_DB_PASSWORD` | 실제 DB 비밀번호 | 프로젝트 만들 때 정한 비밀번호 (모르면 Reset database password) |
| `SUPABASE_URL` | `https://~~~.supabase.co` | Project URL (`.co`까지만, 끝에 `/` 없이) |
| `SUPABASE_PUBLISHABLE_KEY` | `sb_publishable_~~~` | Connect 또는 Project Settings → API Keys |
| `CORS_ORIGIN` (선택) | `http://localhost:5173` | 넣지 않으면 기본값 사용. 여러 개면 쉼표로 구분 |

> 비밀번호·키는 절대 yml이나 코드에 쓰지 않는다 (GitHub에 올라가면 노출됨).

### 프론트엔드 (`frontend/.env.local`, Git 제외)
| 이름 | 값 |
|---|---|
| `VITE_API_BASE_URL` | `http://localhost:8080` |

`.env.local`은 `frontend/.gitignore`에 들어 있어 커밋되지 않는다. 형식은 `.env.example` 참고.

---

## 3. API 요약

| 메서드 | 경로 | 권한 | 응답 |
|---|---|---|---|
| POST | `/api/v1/auth/signup` | 누구나 | 201 |
| POST | `/api/v1/auth/login` | 누구나 | 200 `access_token`, `refresh_token` |
| POST | `/api/v1/auth/refresh` | 누구나 | 200 |
| POST | `/api/v1/auth/logout` | 토큰 | 204 |
| GET | `/api/v1/cats?keyword=&subfamily=` | 누구나 | 200 목록 (파라미터 없으면 전체) |
| GET | `/api/v1/cats/{id}` | 누구나 | 200 / 404 |
| POST | `/api/v1/cats` | 로그인 | 201 / 400 / 401 |
| PUT | `/api/v1/cats/{id}` | 로그인 | 200 / 400 / 401 / 404 |
| DELETE | `/api/v1/cats/{id}` | 로그인 | 204 / 401 / 404 |

---

## 4. 화면

| 경로 | 화면 | 권한 |
|---|---|---|
| `/` | 도감 목록 (사진 카드, 검색·아과 필터, 즐겨찾기) | 누구나 |
| `/cats/:id` | 상세 (큰 사진, 모든 정보, 로그인 시 수정·삭제) | 누구나 |
| `/cats/new` | 등록 (이미지 URL 미리보기) | 로그인 |
| `/cats/:id/edit` | 수정 (기존 값 + 미리보기) | 로그인 |
| `/login` | 로그인 | 비회원 |
| `/signup` | 회원가입 | 비회원 |

---

## 5. 보고서용 캡처 목록

보고서 "0. 개발 요약"과 "4. 구현"에 넣을 화면. 파일 이름 앞 번호대로 찍어 두면 정리하기 쉽다.

### Supabase (0.1 Supabase Database 구축)
- [ ] 01 SQL Editor에서 `cats.sql` 실행 성공 화면 (Success. No rows returned)
- [ ] 02 Table Editor의 `cats` 테이블 15행 (`image_url` 열이 보이게)
- [ ] 03 Table Editor → 테이블 정의(컬럼 타입: `weight_kg` double precision, `image_url` text)
- [ ] 04 Authentication → Users (회원 가입한 테스트 사용자)
- [ ] 05 IntelliJ 환경 변수 설정 창 (**값은 가리고** 이름만 보이게)
- [ ] 06 IntelliJ 실행 로그 (`PostgreSQL JDBC Driver`, Started CatDictionaryApplication)

### Scalar (0.8 Spring Boot JPA, 백엔드 API)
- [ ] 07 Scalar 첫 화면 (Auth, Cats 태그)
- [ ] 08 로그인 없이 `GET /api/v1/cats` → 200, 15개
- [ ] 09 `GET /api/v1/cats?keyword=표범&subfamily=표범아과` → 200 (추가 기능 ①)
- [ ] 10 `POST /api/v1/auth/login` → 200, `access_token` 응답
- [ ] 11 로그인 없이 `POST /api/v1/cats` → **401**
- [ ] 12 토큰 넣고 `POST /api/v1/cats` → **201**
- [ ] 13 `imageUrl: "abc"`로 POST → **400** "이미지 URL은 http:// 또는 https://로 시작해야 합니다."
- [ ] 14 `PUT /api/v1/cats/{id}` → 200
- [ ] 15 `DELETE /api/v1/cats/{id}` → 204, 같은 id로 다시 GET → 404
- [ ] 16 Supabase Table Editor에서 등록·수정·삭제 결과 반영 확인

### 프론트엔드 화면 (0.2~0.7)
- [ ] 17 목록 화면 (비로그인): 사진 카드 15개, 헤더에 로그인/회원가입 (0.7 이미지 출력, 0.6 Tailwind)
- [ ] 18 목록 화면 (로그인 후): 헤더에 이메일·로그아웃, "+ 새 동물 등록" 버튼 → **로그인 전후 차이**
- [ ] 19 로딩 중 화면 (`animate-pulse` 카드) — 개발자 도구 Network → Slow 4G로 느리게 하면 찍기 쉬움
- [ ] 20 상세 화면: 큰 사진 + 정보 (비로그인 / 로그인 각각)
- [ ] 21 회원가입 화면, 로그인 화면, 로그인 실패 메시지
- [ ] 22 비로그인으로 `/cats/new` 주소 입력 → `/login`으로 이동 (0.2 React Router 보호된 라우트)
- [ ] 23 등록 화면: 이미지 URL 붙여 넣은 직후 **미리보기**
- [ ] 24 등록 화면: 잘못된 URL → 미리보기 대체 화면 + 400 오류 메시지
- [ ] 25 수정 화면: 기존 값 + 미리보기, 저장 후 목록·상세 사진이 바뀐 화면
- [ ] 26 삭제 확인 창 (`confirm`)
- [ ] 27 검색("표범") 결과, 아과 필터(고양이아과) 결과 (추가 기능 ①)
- [ ] 28 하트 누른 카드, "즐겨찾기만 보기" 결과, 새로고침 후에도 유지 (추가 기능 ②)
- [ ] 29 개발자 도구 → Application → Session Storage(`cat-dictionary-auth`, 0.3 Zustand) / Local Storage(`cat-dictionary-favorites`)
- [ ] 30 개발자 도구 → Network → 요청 헤더의 `Authorization: Bearer ...` (0.5 Axios 인터셉터)
- [ ] 31 (선택) TanStack Query: 등록 후 목록이 자동 갱신되는 모습 / Network 탭에서 `invalidateQueries` 후 다시 GET

> 캡처에 토큰·비밀번호·DB 비밀번호가 보이면 가리고 넣는다.

---

## 6. 과제 필수 체크리스트

| # | 항목 | 구현 위치 |
|---|---|---|
| 1 | Supabase Database 구축 | `supabase/cats.sql`, `application-supabase.yml`, Supabase Auth (`AuthService.kt`) |
| 2 | React Router | `frontend/src/App.tsx`(`createBrowserRouter`, 레이아웃 라우트), `components/ProtectedRoute.tsx`, `components/Layout.tsx`(`<Outlet />`) |
| 3 | Zustand | `store/useAuthStore.ts`(persist·sessionStorage), `store/useFavoriteStore.ts`(persist·localStorage) |
| 4 | TanStack Query | `hooks/useCats.ts`(`useQuery` 2개, `useMutation` 3개 + `invalidateQueries`), `api/queryClient.ts` |
| 5 | Axios | `api/axiosInstance.ts`(요청 인터셉터 Bearer, 응답 인터셉터 401 → refresh → 재시도), `api/authApi.ts`, `api/catApi.ts` |
| 6 | Tailwind CSS | `vite.config.ts`(`tailwindcss()`), `src/index.css`(`@import "tailwindcss"`), 모든 컴포넌트 |
| 7 | 이미지 출력 | DB `image_url` → `CatResponse.imageUrl` → `components/CatImage.tsx`(목록 `CatCard`, 상세, 폼 미리보기), 백엔드 URL 검증 `CatDto.kt` |
| 8 | Spring Boot JPA | `entity/Cat.kt`(`@Entity`), `repository/JpaCatRepository.kt`(`JpaRepository<Cat, UUID>` + 쿼리 메서드), `CatService.kt`(`@Transactional`) |
