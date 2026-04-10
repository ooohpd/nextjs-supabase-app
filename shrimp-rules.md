# Gather 프로젝트 개발 표준 (AI Agent 전용)

## 프로젝트 개요

- **서비스**: Gather - 초대 링크 기반 소규모 일회성 이벤트 관리 플랫폼
- **스택**: Next.js 16 (App Router) + Supabase (Auth/DB/Storage/Realtime) + TypeScript + Tailwind CSS + shadcn/ui
- **인증**: Google OAuth 전용 (이메일/비밀번호 인증 없음)
- **배포**: Vercel (Fluid Compute)

---

## 디렉토리 구조

```
app/
├── (protected)/          # 인증 필요 라우트 그룹
│   ├── events/           # 이벤트 목록/생성/상세/수정
│   └── profile/          # 사용자 프로필
├── admin/                # 관리자 전용 (role: admin)
│   ├── login/
│   └── (dashboard)/      # 관리자 대시보드 레이아웃 그룹
│       ├── dashboard/
│       ├── events/
│       ├── users/
│       └── analytics/
├── auth/                 # 인증 관련 (공개)
│   ├── callback/route.ts # Google OAuth 콜백
│   ├── login/
│   └── error/
├── join/[invite_code]/   # 초대 링크 참여 (공개)
└── page.tsx              # 랜딩 페이지 (공개)

components/
├── ui/                   # shadcn/ui 컴포넌트 (수정 금지)
└── *.tsx                 # 커스텀 컴포넌트

lib/
├── supabase/
│   ├── server.ts         # 서버 컴포넌트/Route Handler용
│   ├── client.ts         # 클라이언트 컴포넌트용
│   └── proxy.ts          # 미들웨어 전용 (updateSession)
└── utils.ts              # cn() 유틸리티

proxy.ts                  # Next.js 미들웨어 진입점 (루트)
```

---

## Supabase 클라이언트 사용 규칙

### 클라이언트 선택 기준

| 위치                                        | 사용 파일                | import                                                 |
| ------------------------------------------- | ------------------------ | ------------------------------------------------------ |
| 서버 컴포넌트, Route Handler, Server Action | `lib/supabase/server.ts` | `import { createClient } from "@/lib/supabase/server"` |
| 클라이언트 컴포넌트 (`'use client'`)        | `lib/supabase/client.ts` | `import { createClient } from "@/lib/supabase/client"` |
| `proxy.ts` 미들웨어 내부                    | `lib/supabase/proxy.ts`  | 해당 파일 내부에서만 사용                              |

### **[CRITICAL] Supabase 클라이언트 필수 규칙**

- **전역 변수에 클라이언트 저장 절대 금지** — Fluid Compute 환경에서 세션 충돌 발생
- **매 함수/요청마다 새 인스턴스 생성**: `const supabase = await createClient()`
- **서버에서 인증 확인은 반드시 `getClaims()` 사용** (`getUser()` 사용 금지)
- **`createServerClient()`와 `getClaims()` 사이에 코드 삽입 금지**

```typescript
// ✅ 올바른 패턴
const supabase = await createClient();
const { data } = await supabase.auth.getClaims(); // 바로 다음 줄
const user = data?.claims;

// ❌ 잘못된 패턴
const supabase = await createClient();
const someData = await fetchSomething(); // getClaims() 전 다른 코드 금지
const { data } = await supabase.auth.getClaims();
```

---

## 미들웨어(proxy.ts) 수정 규칙

### 공개 경로 추가 시

`lib/supabase/proxy.ts`의 `updateSession()` 내 조건문을 수정한다:

```typescript
// 현재 공개 경로: /, /login, /auth/*
// 새 공개 경로 추가 예시 (/join/*)
if (
  request.nextUrl.pathname !== "/" &&
  !user &&
  !request.nextUrl.pathname.startsWith("/login") &&
  !request.nextUrl.pathname.startsWith("/auth") &&
  !request.nextUrl.pathname.startsWith("/join")  // 추가
) {
```

### `/admin/*` 경로 추가 시

`lib/supabase/proxy.ts`에 별도 role 체크 블록 추가:

```typescript
// 관리자 경로 접근 시 role 검증
if (
  request.nextUrl.pathname.startsWith("/admin") &&
  !request.nextUrl.pathname.startsWith("/admin/login")
) {
  if (user?.app_metadata?.role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    return NextResponse.redirect(url);
  }
}
```

### **[CRITICAL] supabaseResponse 반환 규칙**

- `updateSession()`에서 반환된 `supabaseResponse` 객체를 그대로 반환할 것
- 새 `NextResponse.next()` 생성 시 반드시 `request` 전달 + 쿠키 복사 필수
- 쿠키 수정 절대 금지

---

## 컴포넌트 작성 규칙

### Server vs Client 컴포넌트

- **기본값은 Server Component** — `'use client'` 지시어 없으면 서버
- **`'use client'` 추가 조건**: `useState`, `useEffect`, 이벤트 핸들러, 브라우저 API 사용 시에만
- **클라이언트 컴포넌트는 트리의 말단(leaf)에 배치** — 범위 최소화

```typescript
// ✅ 서버 컴포넌트에서 인증 확인
export default async function Page() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");
}

// ✅ 클라이언트 컴포넌트 (버튼, 상태관리 필요 시)
"use client";
export function SomeButton() { ... }
```

### 폼 구현 패턴

- **React Hook Form + Zod + Server Action + `useActionState`** 패턴 사용
- 클라이언트 컴포넌트에서 `useActionState` 훅으로 Server Action 연결
- Zod 스키마는 `lib/validations/` 또는 해당 기능 폴더에 정의

### shadcn/ui 컴포넌트 규칙

- `components/ui/*` 파일 **직접 수정 금지**
- 새 컴포넌트 추가: `npx shadcn@latest add [component-name]`
- 커스텀 컴포넌트는 `components/` 루트에 작성

---

## 네이밍 및 Import 규칙

### 파일/폴더명

- 파일: `kebab-case.tsx` (예: `event-card.tsx`, `invite-link-button.tsx`)
- 컴포넌트: `PascalCase` (예: `EventCard`, `InviteLinkButton`)
- 폴더: `kebab-case` 또는 소문자

### Import 경로

- **항상 `@/` 경로 별칭 사용** — 상대 경로 깊은 중첩 금지
- Import 순서: 외부 라이브러리 → `@/components` → `@/lib` → `@/types`

```typescript
// ✅ 올바른 import
import { createClient } from "@/lib/supabase/server";
import { EventCard } from "@/components/event-card";

// ❌ 금지
import { createClient } from "../../lib/supabase/server";
```

---

## 스타일링 규칙

- **Tailwind CSS 유틸리티 클래스** 사용
- **조건부 클래스**: `cn()` 함수 사용 (`lib/utils.ts`)
- **컴포넌트 variant**: `class-variance-authority` (CVA) 사용
- 인라인 `style` 속성 사용 금지 (Tailwind로 처리 불가한 경우만 예외)

```typescript
// ✅ 올바른 조건부 클래스
className={cn("base-class", isActive && "active-class", variant === "primary" && "primary-class")}
```

---

## 인증 흐름 규칙

### Google OAuth 흐름

1. `GoogleLoginButton` 컴포넌트 → `supabase.auth.signInWithOAuth({ provider: "google" })`
2. 리다이렉트 URL: `${window.location.origin}/auth/callback`
3. 콜백 처리: `app/auth/callback/route.ts`

### 초대 링크 참여 후 로그인 처리

- 비로그인 사용자가 `/join/[invite_code]` 접근 시:
  1. invite_code를 세션 스토리지 또는 URL 파라미터로 보존
  2. Google 로그인 후 `/auth/callback`에서 invite_code 감지
  3. 자동 참여 처리 후 이벤트 상세 페이지로 리다이렉트

### 관리자 인증

- 로그인 후 `users.role === 'admin'` 확인
- role 확인은 `getClaims()`의 `app_metadata.role` 또는 users 테이블 쿼리로 처리

---

## 데이터베이스 규칙

### 테이블 목록

| 테이블               | 용도                                   |
| -------------------- | -------------------------------------- |
| `users`              | 사용자 정보 (Google OAuth 자동 동기화) |
| `events`             | 이벤트 정보 (invite_code UNIQUE)       |
| `event_participants` | 참여자 정보 (event_id+user_id UNIQUE)  |

### 쿼리 작성 규칙

- **서버 컴포넌트에서 직접 쿼리** — 별도 API Route 생성 불필요
- **모든 테이블에 RLS 정책 적용 필수**
- **관리자 작업(삭제 등)**: `service_role` 키 사용 (서버 사이드 전용)
- Realtime 구독은 클라이언트 컴포넌트의 `useEffect` 내에서 구독/해제

```typescript
// ✅ 서버 컴포넌트에서 데이터 조회
export default async function EventsPage() {
  const supabase = await createClient();
  const { data: events } = await supabase
    .from("events")
    .select("*, event_participants(count)")
    .eq("created_by", user.id);
}
```

---

## 파일 동시 수정 규칙

### 공개 라우트 추가 시 반드시 동시 수정

| 수정 파일               | 수정 이유                            |
| ----------------------- | ------------------------------------ |
| `lib/supabase/proxy.ts` | 공개 경로 조건문에 새 경로 추가      |
| `proxy.ts` (루트)       | matcher 패턴 확인 (필요 시 업데이트) |

### 새 shadcn/ui 컴포넌트 추가 시

| 수행 작업                       | 명령                           |
| ------------------------------- | ------------------------------ |
| CLI로 설치                      | `npx shadcn@latest add [name]` |
| `components/ui/` 자동 생성 확인 | 수동 생성 금지                 |

### DB 스키마 변경 시 반드시 동시 수정

| 수정 파일                            | 수정 이유                 |
| ------------------------------------ | ------------------------- |
| Supabase 마이그레이션 SQL            | 실제 스키마 변경          |
| `types/database.ts` (또는 생성 타입) | TypeScript 타입 동기화    |
| 관련 Zod 스키마                      | 유효성 검사 스키마 동기화 |

---

## 금지 사항

- **Supabase 클라이언트를 모듈 레벨 전역 변수에 저장** — 세션 오염 발생
- **`getUser()` 사용** — `getClaims()` 를 사용할 것
- **`createServerClient()`와 `getClaims()` 사이에 코드 삽입**
- **`components/ui/*` 파일 직접 수정** — CLI로만 추가
- **상대 경로 깊은 중첩** (`../../lib/...`) — `@/` 사용
- **`supabaseResponse` 쿠키 수정** — 미들웨어 세션 파괴
- **Server Component에서 불필요한 `'use client'` 선언** — 범위 최소화
- **이메일/비밀번호 인증 구현** — Google OAuth 전용 프로젝트
- **인라인 `style` 속성** — Tailwind CSS로 처리
- **`app_metadata` 직접 수정** — Supabase 서비스 키로만 변경 가능

---

## AI 판단 기준 (Decision Tree)

### 새 페이지 추가 시

```
인증 필요?
├── YES → app/(protected)/ 하위에 생성
│         └── proxy.ts 공개 경로 조건 확인 (수정 불필요)
├── NO + 관리자? → app/admin/ 하위에 생성
│                   └── lib/supabase/proxy.ts에 admin role 체크 추가
└── NO + 공개? → app/ 루트 또는 app/[feature]/ 생성
                  └── lib/supabase/proxy.ts 공개 경로 조건에 추가
```

### 데이터 fetch 위치 결정

```
상태/이벤트 핸들러 필요?
├── NO → Server Component에서 직접 fetch (supabase 쿼리)
└── YES → 부모 Server Component에서 fetch → props로 전달
           └── 실시간 데이터? → Client Component에서 Realtime 구독
```

### 컴포넌트 파일 위치

```
shadcn/ui 기본 컴포넌트?
├── YES → npx shadcn@latest add [name] → components/ui/ 자동 생성
└── NO → components/[feature-name].tsx 생성 (kebab-case)
```
