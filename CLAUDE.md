# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 프로젝트 개요

Next.js 와 Supabase를 사용한 풀스택 웹 애플리케이션 스타터 킷입니다. App Router, Server Components, 그리고 Supabase Auth를 활용한 인증 시스템을 포함하고 있습니다.

## 주요 기술 스택

- **프레임워크**: Next.js (최신 버전, App Router)
- **인증/데이터베이스**: Supabase (@supabase/ssr, @supabase/supabase-js)
- **스타일링**: Tailwind CSS
- **UI 컴포넌트**: shadcn/ui (new-york 스타일, Radix UI 기반)
- **테마**: next-themes (다크 모드 지원)
- **아이콘**: Lucide React
- **타입스크립트**: 엄격 모드 활성화

## 개발 명령어

```bash
# 개발 서버 실행 (Turbopack 사용)
npm run dev

# 프로덕션 빌드
npm run build

# 프로덕션 서버 실행
npm start

# 코드 검사 및 포맷팅
npm run lint           # ESLint 검사
npm run lint:fix       # ESLint 자동 수정
npm run format         # Prettier 포맷팅
npm run format:check   # Prettier 검사만
npm run typecheck      # TypeScript 타입 체크
npm run check-all      # 모든 검사 통합 실행 (권장)
```

shadcn/ui 컴포넌트 추가:

```bash
npx shadcn@latest add [component-name]
```

## ✅ 작업 완료 체크리스트

```bash
npm run check-all   # 모든 검사 통과 확인
npm run build       # 빌드 성공 확인
```

## 환경 변수 설정

`.env.local` 파일에 다음 변수가 필요합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=...  # anon key도 사용 가능
```

## 아키텍처 개요

**Next.js App Router + Supabase Auth + shadcn/ui** 스택의 스타터킷입니다.

### 인증 흐름

- `proxy.ts` — Next.js 라우팅 프록시. 모든 요청을 가로채 `lib/supabase/proxy.ts`의 `updateSession()`을 호출해 쿠키 기반 세션을 갱신합니다.
- `lib/supabase/proxy.ts` — 세션 갱신 로직. 미인증 사용자를 `/auth/login`으로 리다이렉트합니다. `/`, `/login`, `/auth/*` 경로는 공개.
- `app/protected/` — 인증된 사용자만 접근 가능한 페이지. 서버 컴포넌트에서 직접 `createClient()`로 사용자 확인.

### Supabase 클라이언트 패턴

**반드시 요청/함수마다 새 클라이언트 인스턴스를 생성해야 합니다** (전역 변수로 저장 금지 — Fluid compute 호환성).

- `lib/supabase/server.ts` — 서버 컴포넌트, Route Handler용 (`cookies()`로 세션 관리)
- `lib/supabase/client.ts` — 클라이언트 컴포넌트용 (`createBrowserClient`)
- `lib/supabase/proxy.ts` — 라우팅 프록시 전용

서버에서 인증 확인:

```ts
const supabase = await createClient();
const { data } = await supabase.auth.getClaims();
// getClaims()와 createServerClient() 사이에 다른 코드 삽입 금지
```

### 라우트 구조

```
app/
├── page.tsx                  # 홈 (공개)
├── protected/                # 인증 필요 영역
│   ├── layout.tsx
│   └── page.tsx
└── auth/
    ├── confirm/route.ts      # 이메일 확인 콜백
    ├── login/page.tsx
    ├── sign-up/page.tsx
    ├── sign-up-success/page.tsx
    ├── forgot-password/page.tsx
    ├── update-password/page.tsx
    └── error/page.tsx
```

## 코드 규칙

### 파일/폴더 네이밍

- 파일명: `kebab-case` (예: `user-profile.tsx`)
- 컴포넌트명: `PascalCase`
- 폴더명: `kebab-case` 또는 소문자

### Import 순서

1. 외부 라이브러리 (`react`, `next`, 등)
2. 내부 경로 별칭 (`@/components/...`, `@/lib/...`)
3. 상대 경로

항상 경로 별칭 사용 (`@/...`), 상대 경로 깊은 중첩 금지.

### Server vs Client 컴포넌트

- 기본값은 Server Component. `'use client'`는 상태/이벤트 핸들러가 필요할 때만.
- 클라이언트 컴포넌트는 트리의 말단(leaf)에 배치해 범위 최소화.
- 폼 제출은 React 19 `useActionState` + Server Action 패턴 사용.

### 스타일링

- Tailwind CSS 유틸리티 클래스 사용
- 조건부 클래스는 `cn()` (`lib/utils.ts`) 사용
- 컴포넌트 변형은 `class-variance-authority` (CVA) 사용

## 주요 설정 파일

- `next.config.ts` — `cacheComponents: true` 활성화됨 (Cache Components 기능)
- `components.json` — shadcn/ui 설정 (기본 스타일 초기화됨)
- `app/globals.css` — `@import "tailwindcss"`, `@import "tw-animate-css"`, `@theme inline` 테마
