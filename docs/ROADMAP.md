# Gather - 일회성 이벤트 관리 플랫폼 개발 로드맵

초대 링크 하나로 생일 파티, 워크샵, 세미나 등 소규모 일회성 이벤트를 간편하게 생성하고 관리하는 모바일 퍼스트 플랫폼

## 개요

Gather는 5-30명 규모의 소규모 일회성 이벤트 주최자와 참여자를 위한 올인원 이벤트 관리 플랫폼으로 다음 기능을 제공합니다:

- **이벤트 생성 및 관리**: 제목, 설명, 날짜, 장소, 커버 이미지로 이벤트를 생성하고 수정/삭제
- **초대 링크 기반 참여**: 고유 초대 코드 자동 생성, 카카오톡/문자/클립보드 공유, 링크 클릭만으로 자동 참여
- **실시간 참여자 목록**: Supabase Realtime을 활용한 참여자 목록 즉시 업데이트
- **내 이벤트 대시보드**: 주최/참여 이벤트 카드 리스트, 예정/진행 중/종료 상태별 자동 분류
- **관리자 대시보드**: 주요 지표 카드, 이벤트/사용자 관리 테이블, 통계 그래프 (Recharts)

## 현재 진행 상황

| 항목                                                                 | 상태    |
| -------------------------------------------------------------------- | ------- |
| 프로젝트 초기 설정 (Next.js 16, TypeScript, Tailwind CSS)            | ✅ 완료 |
| shadcn/ui 설치 및 기본 컴포넌트 구성 (Button, Card, Input, Label 등) | ✅ 완료 |
| 개발 도구 설정 (ESLint, Prettier, Husky, lint-staged)                | ✅ 완료 |
| Google OAuth 로그인/회원가입 (F010)                                  | ✅ 완료 |
| Supabase 프로젝트 생성 및 환경 변수 설정                             | ✅ 완료 |
| 기본 인증 흐름 (proxy.ts, 세션 관리, 보호된 라우트)                  | ✅ 완료 |

## 개발 워크플로우

1. **작업 계획**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - 새로운 작업을 포함하도록 `ROADMAP.md` 업데이트
   - 우선순위 작업은 마지막 완료된 작업 다음에 삽입

2. **작업 생성**
   - 기존 코드베이스를 학습하고 현재 상태를 파악
   - `/tasks` 디렉토리에 새 작업 파일 생성
   - 명명 형식: `XXX-description.md` (예: `001-setup.md`)
   - 고수준 명세서, 관련 파일, 수락 기준, 구현 단계 포함
   - API/비즈니스 로직 작업 시 "## 테스트 체크리스트" 섹션 필수 포함 (Playwright MCP 테스트 시나리오 작성)
   - 예시를 위해 `/tasks` 디렉토리의 마지막 완료된 작업 참조

3. **작업 구현**
   - 작업 파일의 명세서를 따름
   - 기능과 기능성 구현
   - API 연동 및 비즈니스 로직 구현 시 Playwright MCP로 테스트 수행 필수
   - 각 단계 후 작업 파일 내 단계 진행 상황 업데이트
   - 구현 완료 후 Playwright MCP를 사용한 E2E 테스트 실행
   - 테스트 통과 확인 후 다음 단계로 진행
   - 각 단계 완료 후 중단하고 추가 지시를 기다림

4. **로드맵 업데이트**
   - 로드맵에서 완료된 작업을 ✅로 표시

---

## 개발 단계

### Phase 1: MVP 기반 인프라 구축

> 데이터베이스 스키마, 타입 정의, 라우트 구조, 공통 레이아웃 등 애플리케이션의 전체 골격을 먼저 완성합니다.

- **TASK-001: 데이터베이스 스키마 생성 및 RLS 정책 설정** - 우선순위
  - 담당: DB/인프라
  - 의존성: 없음
  - Supabase에 users, events, event_participants 테이블 생성
  - users 테이블: id, email, name, avatar_url, role('user'/'admin'), created_at, updated_at
  - events 테이블: id, title, description, location, event_date, cover_image_url, invite_code(UNIQUE), status, created_by(FK), created_at, updated_at
  - event_participants 테이블: id, event_id(FK), user_id(FK), role('host'/'participant'), joined_at, (event_id, user_id) UNIQUE 제약 조건
  - 인덱스 생성: events.invite_code, events.created_by, event_participants.event_id, event_participants.user_id
  - Row Level Security(RLS) 정책 설정: users 본인 정보만 수정, events 주최자만 수정/삭제, event_participants 본인만 참여 취소
  - Google OAuth 로그인 시 users 테이블에 자동 프로필 동기화 트리거 함수 작성

- **TASK-002: Supabase Storage 버킷 및 Realtime 설정**
  - 담당: 인프라
  - 의존성: TASK-001
  - event-covers Storage 버킷 생성 (Public 읽기 권한)
  - 파일 업로드 제한 설정: 최대 5MB, 허용 확장자 jpg/png/webp
  - Supabase Realtime 활성화: event_participants 테이블 변경 감지 설정
  - Storage 업로드/삭제 헬퍼 함수 작성 (lib/supabase/storage.ts)

- **TASK-003: TypeScript 타입 정의 및 Zod 스키마 작성**
  - 담당: 프론트엔드/백엔드
  - 의존성: TASK-001
  - Supabase Database 타입 자동 생성 (npx supabase gen types typescript)
  - 도메인 타입 정의: User, Event, EventParticipant, EventStatus, ParticipantRole 등 (types/ 디렉토리)
  - API 응답 타입 정의: ApiResponse<T>, PaginatedResponse<T> 등
  - React Hook Form + Zod 설치 및 폼 유효성 검사 스키마 작성
  - 이벤트 생성/수정 폼 스키마: 제목(필수, 최대 50자), 설명(선택, 최대 500자), 날짜(필수), 장소(필수, 최대 100자)
  - 프로필 수정 폼 스키마: 이름(필수, 최대 50자)

- **TASK-004: 전체 라우트 구조 및 레이아웃 골격 생성**
  - 담당: 프론트엔드
  - 의존성: TASK-003
  - App Router 기반 전체 라우트 구조 생성:
    - `app/(public)/page.tsx` - 홈 (랜딩 페이지)
    - `app/(protected)/events/page.tsx` - 내 이벤트 목록
    - `app/(protected)/events/new/page.tsx` - 이벤트 생성
    - `app/(protected)/events/[id]/page.tsx` - 이벤트 상세
    - `app/(protected)/events/[id]/edit/page.tsx` - 이벤트 수정
    - `app/(protected)/profile/page.tsx` - 프로필
    - `app/join/[invite_code]/page.tsx` - 초대 링크 참여 (공개/조건부 인증)
    - `app/admin/login/page.tsx` - 관리자 로그인
    - `app/admin/(dashboard)/dashboard/page.tsx` - 관리자 대시보드
    - `app/admin/(dashboard)/events/page.tsx` - 관리자 이벤트 관리
    - `app/admin/(dashboard)/users/page.tsx` - 관리자 사용자 관리
    - `app/admin/(dashboard)/analytics/page.tsx` - 관리자 통계 분석
  - 모바일 레이아웃: 고정 하단 내비게이션 바 (내 이벤트, 새 이벤트, 프로필) - 64px 높이
  - 관리자 데스크톱 레이아웃: 좌측 사이드바 (240px) + 메인 콘텐츠 영역
  - proxy.ts 미들웨어 업데이트: /admin/_ 경로 관리자 role 체크 추가, /join/_ 경로 공개 허용
  - 각 페이지에 빈 껍데기 컴포넌트 배치 (페이지 제목, 로딩 상태만 표시)
  - 공통 에러 페이지: error.tsx, not-found.tsx, loading.tsx 생성

- **TASK-005: 공통 UI 컴포넌트 및 디자인 시스템 구축**
  - 담당: 프론트엔드
  - 의존성: TASK-004
  - shadcn/ui 추가 컴포넌트 설치: Avatar, Dialog, Toast, Tabs, Table, Select, Textarea, Separator, Badge, Skeleton
  - 디자인 토큰 설정: Primary(Emerald 500 #10B981), Accent(Amber 500 #F59E0B), 다크 모드 색상
  - 공통 컴포넌트 구현:
    - EventCard: 커버 이미지(16:9), 제목, 날짜, 참여자 수, 상태 뱃지 표시
    - StatusBadge: 예정(upcoming)/진행 중(ongoing)/종료(ended) 상태별 색상 뱃지
    - ParticipantAvatar: 사용자 프로필 사진 + 이름 표시
    - EmptyState: 이벤트가 없을 때 표시하는 빈 상태 UI
    - PageHeader: 페이지 제목 + 부제목 + 액션 버튼
    - BottomNav: 모바일 고정 하단 내비게이션 바
    - AdminSidebar: 관리자 좌측 사이드바
    - ConfirmDialog: 삭제 등 확인 다이얼로그
    - ImageUploader: 커버 이미지 업로드 컴포넌트 (미리보기 포함)
  - 더미 데이터 생성 유틸리티 작성 (lib/dummy-data.ts): 샘플 이벤트 5개, 샘플 사용자 10명, 샘플 참여자 데이터

---

### Phase 2: MVP 핵심 기능 UI 완성 (더미 데이터 활용)

> 모든 사용자 페이지의 UI를 더미 데이터로 완성하여, 전체 앱 플로우를 체험할 수 있는 상태를 만듭니다.

- **TASK-006: 홈 페이지 (랜딩) UI 구현** - 우선순위
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 서비스 핵심 가치 제안 섹션: 3가지 주요 기능 카드 (이벤트 생성, 초대 링크 공유, 실시간 참여)
  - 사용 방법 설명 섹션: 주최자/참여자 플로우 시각적 표현
  - "Google로 시작하기" CTA 버튼 (기존 Google OAuth 연동)
  - 모바일 퍼스트 반응형 디자인
  - 로그인 사용자는 내 이벤트 목록 페이지로 자동 리디렉션

- **TASK-007: 내 이벤트 목록 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 이벤트 카드 리스트: EventCard 컴포넌트 활용 (커버 이미지, 제목, 날짜, 참여자 수 표시)
  - 상태별 필터 탭: 전체/예정/진행 중/종료 (Tabs 컴포넌트 활용) - F008
  - 플로팅 "+ 새 이벤트 만들기" 버튼 (Emerald 500, 하단 우측 고정)
  - 빈 상태 UI: EmptyState 컴포넌트 활용 ("아직 이벤트가 없습니다" + 생성 유도)
  - 더미 데이터로 카드 리스트 렌더링 (주최/참여 이벤트 구분)
  - 로딩 스켈레톤 UI (Skeleton 컴포넌트)

- **TASK-008: 이벤트 생성/수정 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 이벤트 생성 폼: React Hook Form + Zod 기반 - F001
    - 커버 이미지 업로드 영역 (ImageUploader, 16:9 미리보기) - F009
    - 이벤트 제목 입력 (필수, 최대 50자, 글자 수 카운터)
    - 이벤트 설명 입력 (선택, 최대 500자, Textarea)
    - 이벤트 날짜/시간 선택 (필수, 날짜 피커)
    - 장소 입력 (필수, 최대 100자)
  - 입력 유효성 검사 에러 메시지 표시
  - "이벤트 생성" / "수정 완료" 제출 버튼
  - 이벤트 수정 페이지: 동일 폼에 기존 데이터 자동 채우기 (더미 데이터)
  - 모바일 최적화: 터치 영역 48px 이상, 입력 필드 간격 확보

- **TASK-009: 이벤트 상세 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 커버 이미지 표시 (16:9 비율, next/image 최적화) - F009
  - 이벤트 정보 표시: 제목, 날짜, 장소, 설명 - F001
  - 이벤트 상태 뱃지 (StatusBadge: 예정/진행 중/종료) - F008
  - 초대 링크 공유 섹션 - F002, F003
    - 초대 링크 텍스트 표시 (예: gather.app/join/abc123)
    - "링크 복사" 버튼 (클립보드 복사 + Toast 알림)
    - "카카오톡 공유" 버튼
    - "문자 공유" 버튼
  - 참여자 목록 섹션 - F005
    - ParticipantAvatar 컴포넌트로 참여자 프로필 사진 + 이름 + 역할(host/participant) 표시
    - 참여자 수 카운트 ("N명 참여 중")
  - 주최자 전용 버튼: "이벤트 수정", "이벤트 삭제" (ConfirmDialog) - F006
  - 더미 데이터로 전체 UI 렌더링

- **TASK-010: 초대 링크 참여 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 이벤트 미리보기: 커버 이미지, 제목, 날짜, 장소, 주최자 정보 표시 - F004
  - 비로그인 사용자: "Google로 참여하기" 버튼 표시 - F010
  - 로그인 사용자: "참여하기" 버튼 또는 자동 참여 처리
  - 이미 참여한 경우: "이미 참여한 이벤트입니다" 메시지 + 이벤트 상세 이동 버튼
  - 유효하지 않은 초대 코드: 404 에러 페이지
  - 종료된 이벤트: "이미 종료된 이벤트입니다" 메시지

- **TASK-011: 프로필 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 프로필 사진 표시 (Avatar, Google OAuth에서 자동 가져오기) - F011
  - 이름 표시/수정 (인라인 편집, 최대 50자)
  - 이메일 표시 (수정 불가, 비활성화 상태)
  - 가입일 표시
  - "로그아웃" 버튼 (기존 로그아웃 로직 재활용)
  - 다크 모드 토글 (next-themes, 기존 ThemeSwitcher 활용)

---

### Phase 3: 관리자 대시보드 UI 완성 (더미 데이터 활용)

> 관리자 전용 페이지의 UI를 더미 데이터로 완성합니다. 데스크톱 최적화 디자인을 적용합니다.

- **TASK-012: 관리자 로그인 및 레이아웃 UI 구현** - 우선순위
  - 담당: 프론트엔드
  - 의존성: TASK-005
  - 관리자 로그인 페이지: Google OAuth 로그인 + role 체크 안내 문구 - F010
  - 일반 사용자 접근 시 "관리자 권한이 없습니다" 에러 표시
  - 관리자 대시보드 사이드바 레이아웃 (AdminSidebar)
    - 로고 영역 (64px)
    - 메뉴 항목: 대시보드 메인, 이벤트 관리, 사용자 관리, 통계 분석
    - 활성 메뉴 하이라이트 (Emerald 500 배경)
    - 하단 로그아웃 버튼

- **TASK-013: 관리자 대시보드 메인 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-012
  - 주요 지표 카드 (Card 컴포넌트) - F012
    - 오늘 생성된 이벤트 수
    - 이번 주 생성된 이벤트 수
    - 이번 달 생성된 이벤트 수
    - 전체 이벤트 수
    - 오늘 가입한 사용자 수
    - 이번 주 가입한 사용자 수
    - 전체 사용자 수
  - 각 카드에 아이콘 (Lucide React, 32px) + 수치 + 라벨
  - 빠른 링크: 이벤트 관리, 사용자 관리, 통계 분석 바로가기
  - 더미 데이터로 지표 렌더링

- **TASK-014: 관리자 이벤트 관리 테이블 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-012
  - 전체 이벤트 테이블 (Table 컴포넌트): 제목, 주최자, 날짜, 참여자 수, 상태, 생성일 - F013
  - 검색 기능: 제목, 주최자 이름으로 검색 (Input + 검색 아이콘)
  - 상태별 필터: 전체/예정/진행 중/종료 (Select 컴포넌트)
  - 날짜 범위 필터
  - 정렬 기능: 날짜, 참여자 수 기준 (컬럼 헤더 클릭)
  - 각 행 "삭제" 버튼 (ConfirmDialog)
  - 페이지네이션 (20개씩, 하단 중앙)
  - 행 클릭 시 이벤트 상세 페이지 이동
  - 더미 데이터로 테이블 렌더링

- **TASK-015: 관리자 사용자 관리 테이블 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-012
  - 전체 사용자 테이블: 프로필 사진, 이름, 이메일, 역할, 가입일, 생성한 이벤트 수, 참여한 이벤트 수 - F014
  - 검색 기능: 이름, 이메일로 검색
  - 역할별 필터: 전체/일반 사용자/관리자 (Select)
  - 정렬 기능: 가입일, 이벤트 수 기준
  - 각 행 "삭제" 버튼 (자신은 삭제 불가, ConfirmDialog)
  - 페이지네이션 (20개씩)
  - 더미 데이터로 테이블 렌더링

- **TASK-016: 관리자 통계 분석 페이지 UI 구현**
  - 담당: 프론트엔드
  - 의존성: TASK-012
  - Recharts 라이브러리 설치 및 설정 - F015
  - 이벤트 생성 추이 그래프 (Line Chart, Emerald 500 선): 최근 7일 기본
  - 사용자 증가 추이 그래프 (Line Chart): 최근 7일 기본
  - 기간 선택 드롭다운: 최근 7일/최근 30일/최근 90일 (Select)
  - 주요 지표 요약 카드: 총 이벤트 수, 총 사용자 수, 평균 참여자 수
  - Recharts 툴팁: 흰색 배경, Shadow-lg
  - 더미 데이터로 그래프 렌더링

---

### Phase 4: 핵심 기능 백엔드 구현 및 데이터 연동

> 더미 데이터를 실제 Supabase API 호출로 교체하고, 핵심 비즈니스 로직을 구현합니다.

- **TASK-017: 사용자 프로필 동기화 및 관리 API 구현** - 우선순위
  - 담당: 백엔드
  - 의존성: TASK-001, TASK-003
  - Google OAuth 로그인 시 users 테이블 자동 동기화: name, email, avatar_url
  - 사용자 프로필 조회 API (Server Component에서 직접 호출)
  - 사용자 이름 수정 API (Server Action)
  - 관리자 role 확인 로직 (getClaims 활용)
  - Playwright MCP를 활용한 테스트: 로그인 후 프로필 데이터 동기화 검증

- **TASK-018: 이벤트 CRUD API 및 Server Actions 구현**
  - 담당: 백엔드
  - 의존성: TASK-001, TASK-002, TASK-003
  - 이벤트 생성 Server Action - F001
    - 폼 데이터 수신 및 Zod 유효성 검사
    - invite_code 자동 생성 (8자리 랜덤 문자열, UNIQUE 보장) - F002
    - events 테이블 INSERT + event_participants(host) INSERT (트랜잭션)
  - 이벤트 수정 Server Action - F006
    - 주최자 권한 확인 후 events 테이블 UPDATE
  - 이벤트 삭제 Server Action - F006
    - 주최자 권한 확인 후 events + event_participants CASCADE DELETE
  - 커버 이미지 업로드/수정/삭제 처리 (Supabase Storage) - F009
  - 내 이벤트 목록 조회 (주최 + 참여 이벤트) - F007
    - 상태별 필터링 (예정/진행 중/종료) - F008
  - 이벤트 상세 조회 (참여자 목록 포함)
  - Playwright MCP를 활용한 테스트: 이벤트 생성/수정/삭제/조회 전체 CRUD 플로우 검증

- **TASK-019: 초대 링크 참여 로직 구현**
  - 담당: 백엔드
  - 의존성: TASK-018
  - invite_code로 이벤트 조회 API - F002
  - 초대 링크 참여 Server Action - F004
    - invite_code 유효성 검사 (존재 여부, 이벤트 종료 여부)
    - 중복 참여 방지 (event_id, user_id UNIQUE 체크)
    - event_participants 테이블 INSERT (role: participant)
    - 비로그인 사용자: 로그인 후 자동 참여 처리 (redirect URL에 invite_code 포함)
  - 초대 링크 공유 기능 - F003
    - 클립보드 복사 (navigator.clipboard API)
    - 카카오톡 공유 (Kakao JavaScript SDK)
    - 문자 공유 (sms: URI scheme)
  - Playwright MCP를 활용한 테스트: 초대 링크 클릭 -> 미리보기 -> 로그인 -> 자동 참여 전체 플로우 검증

- **TASK-020: 실시간 참여자 목록 구현**
  - 담당: 프론트엔드/백엔드
  - 의존성: TASK-018, TASK-019
  - Supabase Realtime 구독 설정 (event_participants 테이블) - F005
  - 클라이언트 컴포넌트: useEffect 내 Realtime 채널 구독/해제
  - 참여자 추가 시 목록 즉시 업데이트 (INSERT 이벤트 감지)
  - 참여자 수 실시간 카운트 업데이트
  - 이벤트 상세 페이지에 실시간 참여자 목록 통합
  - Playwright MCP를 활용한 테스트: 두 브라우저 세션으로 실시간 업데이트 검증

- **TASK-021: 이벤트 상태 자동 분류 로직 구현**
  - 담당: 백엔드
  - 의존성: TASK-018
  - 이벤트 날짜 기준 상태 자동 분류 - F008
    - upcoming: event_date > 현재 시각
    - ongoing: event_date 당일 (같은 날)
    - ended: event_date < 현재 시각 (자정 기준)
  - 이벤트 조회 시 status 필드 동적 계산 또는 Supabase Cron Job으로 배치 업데이트
  - 내 이벤트 목록 및 이벤트 상세 페이지에서 상태 뱃지 실시간 반영

- **TASK-022: 모든 페이지 더미 데이터를 실제 API로 교체**
  - 담당: 프론트엔드
  - 의존성: TASK-017, TASK-018, TASK-019, TASK-020, TASK-021
  - 홈 페이지: 로그인 상태 확인 후 리디렉션 로직 연결
  - 내 이벤트 목록 페이지: 실제 이벤트 데이터 조회 연결
  - 이벤트 생성/수정 페이지: Server Action 연결
  - 이벤트 상세 페이지: 실제 데이터 + 실시간 참여자 목록 연결
  - 초대 링크 참여 페이지: 실제 초대 코드 검증 + 참여 로직 연결
  - 프로필 페이지: 실제 사용자 데이터 조회/수정 연결
  - 더미 데이터 유틸리티 (lib/dummy-data.ts) 참조 제거

- **TASK-022-1: MVP 핵심 기능 통합 테스트**
  - 담당: QA
  - 의존성: TASK-022
  - Playwright MCP를 사용한 전체 사용자 플로우 E2E 테스트
  - 주최자 플로우: 로그인 -> 이벤트 생성 -> 초대 링크 공유 -> 참여자 목록 확인 -> 이벤트 수정/삭제
  - 참여자 플로우: 초대 링크 클릭 -> 이벤트 미리보기 -> 로그인 -> 자동 참여 -> 이벤트 상세 확인
  - 에러 핸들링 테스트: 잘못된 초대 코드, 중복 참여, 권한 없는 수정/삭제 시도
  - 엣지 케이스 테스트: 종료된 이벤트 참여 시도, 이미 참여한 이벤트 재참여 시도

---

### Phase 5: 관리자 기능 백엔드 구현 및 데이터 연동

> 관리자 대시보드의 더미 데이터를 실제 Supabase 쿼리로 교체합니다.

- **TASK-023: 관리자 인증 및 접근 제어 구현** - 우선순위
  - 담당: 백엔드
  - 의존성: TASK-017
  - 관리자 로그인: Google OAuth 로그인 후 users.role === 'admin' 체크
  - 관리자 미들웨어: /admin/\* 경로 접근 시 role 검증 (proxy.ts 업데이트)
  - 일반 사용자 접근 시 에러 페이지 리디렉션
  - 관리자 세션 관리 및 로그아웃 처리
  - Playwright MCP를 활용한 테스트: 관리자/일반 사용자 접근 제어 검증

- **TASK-024: 관리자 대시보드 메인 데이터 연동**
  - 담당: 백엔드
  - 의존성: TASK-023
  - 주요 지표 카드 SQL 쿼리 구현 - F012
    - 오늘/이번 주/이번 달/전체 이벤트 수 (COUNT + DATE 필터)
    - 오늘/이번 주/전체 사용자 수 (COUNT + DATE 필터)
  - Server Component에서 Supabase 직접 쿼리 호출
  - 더미 데이터를 실제 데이터로 교체

- **TASK-025: 관리자 이벤트/사용자 관리 테이블 데이터 연동**
  - 담당: 백엔드
  - 의존성: TASK-023
  - 이벤트 관리 - F013
    - 이벤트 목록 조회 (페이지네이션, 검색, 필터)
    - 관리자 이벤트 삭제 Server Action (RLS 우회: service_role 키 사용)
  - 사용자 관리 - F014
    - 사용자 목록 조회 (페이지네이션, 검색, 필터)
    - 관리자 사용자 삭제 Server Action (자기 자신 삭제 방지)
  - 정렬 기능: 서버 사이드 정렬 (Supabase .order() 활용)
  - 더미 데이터를 실제 데이터로 교체
  - Playwright MCP를 활용한 테스트: 검색/필터/삭제/페이지네이션 전체 동작 검증

- **TASK-026: 관리자 통계 분석 데이터 연동**
  - 담당: 백엔드
  - 의존성: TASK-023
  - 이벤트 생성 추이 데이터 쿼리 (GROUP BY DATE, 최근 7/30/90일) - F015
  - 사용자 증가 추이 데이터 쿼리 (GROUP BY DATE, 최근 7/30/90일)
  - 주요 지표 요약: 총 이벤트 수, 총 사용자 수, 평균 참여자 수 (AVG)
  - 기간 선택 드롭다운 → 서버 사이드 쿼리 파라미터 연동
  - 더미 데이터를 실제 Recharts 데이터 포맷으로 교체
  - Playwright MCP를 활용한 테스트: 기간별 그래프 데이터 변경 검증

- **TASK-026-1: 관리자 기능 통합 테스트**
  - 담당: QA
  - 의존성: TASK-024, TASK-025, TASK-026
  - Playwright MCP를 사용한 관리자 전체 플로우 E2E 테스트
  - 관리자 플로우: 로그인 -> 지표 확인 -> 이벤트 관리(검색/필터/삭제) -> 사용자 관리 -> 통계 분석
  - 권한 테스트: 일반 사용자의 관리자 페이지 접근 차단 검증
  - 데이터 정합성 테스트: 이벤트/사용자 삭제 후 지표 카드 및 통계 그래프 반영 확인

---

### Phase 6: 품질 개선 및 배포

> UX 개선, 성능 최적화, 테스트, 프로덕션 배포를 수행합니다.

- **TASK-027: Toast 알림 시스템 및 에러 핸들링 완성** - 우선순위
  - 담당: 프론트엔드
  - 의존성: TASK-022
  - shadcn/ui Toast 컴포넌트 기반 알림 시스템 통합
  - 성공 알림: 이벤트 생성/수정/삭제 완료, 참여 완료, 프로필 수정 완료
  - 에러 알림: API 호출 실패, 유효성 검사 실패, 권한 없음
  - 전역 에러 바운더리 (error.tsx, global-error.tsx)
  - 404 페이지 커스터마이징 (not-found.tsx)
  - 로딩 상태 표시 통합 (loading.tsx, Suspense, Skeleton)

- **TASK-028: 다크 모드 및 반응형 디자인 최적화**
  - 담당: 프론트엔드
  - 의존성: TASK-022
  - next-themes를 활용한 다크 모드 전체 적용
  - 모든 페이지 다크 모드 색상 검증 및 조정
  - 모바일/태블릿/데스크톱 반응형 디자인 최종 검증
  - 터치 영역 확대 (최소 48px) 재검증
  - 스크롤 성능 최적화 (가상 스크롤 검토)

- **TASK-029: 성능 최적화 및 SEO**
  - 담당: 프론트엔드/인프라
  - 의존성: TASK-022, TASK-025
  - next/image를 활용한 이미지 최적화 (커버 이미지 lazy loading, sizes 속성)
  - 메타데이터 설정: generateMetadata 함수 활용 (페이지별 title, description, og:image)
  - 초대 링크 페이지 OG 이미지 동적 생성 (next/og)
  - robots.txt, sitemap.xml 생성
  - Lighthouse 스코어 90+ 달성 목표
  - 코드 스플리팅 확인 (Next.js 자동 처리)
  - Supabase 쿼리 최적화 (불필요한 필드 제거, 인덱스 활용 확인)

- **TASK-030: E2E 테스트 및 전체 플로우 검증**
  - 담당: QA
  - 의존성: TASK-022-1, TASK-026-1, TASK-027
  - Playwright MCP를 활용한 전체 사용자 플로우 최종 검증
    - 주최자 전체 여정: 홈 -> 로그인 -> 이벤트 생성 -> 초대 링크 공유 -> 참여자 확인 -> 수정/삭제
    - 참여자 전체 여정: 초대 링크 -> 미리보기 -> 로그인 -> 자동 참여 -> 상세 확인 -> 내 이벤트 목록
    - 관리자 전체 여정: 관리자 로그인 -> 대시보드 -> 이벤트 관리 -> 사용자 관리 -> 통계 분석
  - 크로스 브라우저 테스트 (Chrome, Safari, Firefox)
  - 모바일 반응형 테스트 (다양한 뷰포트)
  - 에러 시나리오 테스트: 네트워크 오류, 인증 만료, 동시 접속

- **TASK-031: Vercel 프로덕션 배포**
  - 담당: 인프라
  - 의존성: TASK-029, TASK-030
  - Vercel 프로젝트 연결 및 환경 변수 설정
  - 프로덕션 빌드 테스트 (npm run build)
  - Supabase 프로덕션 환경 설정 (URL, anon key)
  - 도메인 연결 (선택)
  - 배포 후 전체 기능 스모크 테스트

---

### Phase 7: 추가 기능 (Post-MVP)

> MVP 출시 이후 사용자 피드백을 반영하여 추가 기능을 개발합니다.

- **TASK-032: 정산 관리 기능 (F101)**
  - 담당: 풀스택
  - 의존성: Phase 6 완료
  - 정산 항목 생성 (이벤트별)
  - N분의 1 자동 계산
  - 참여자별 송금 완료 체크리스트
  - 정산 현황 실시간 표시

- **TASK-033: 카풀 관리 기능 (F102)**
  - 담당: 풀스택
  - 의존성: Phase 6 완료
  - 운전자 등록 (차량 정보, 탑승 가능 인원)
  - 탑승자 신청/배정
  - 카풀 현황 조회

- **TASK-034: 알림 시스템 (F103)**
  - 담당: 백엔드/인프라
  - 의존성: Phase 6 완료
  - 이메일 알림 (새 이벤트 초대, 리마인더)
  - 푸시 알림 (PWA 또는 Firebase Cloud Messaging)
  - 알림 설정 관리 (사용자별 On/Off)

- **TASK-035: 이벤트 공지 기능 (F104)**
  - 담당: 풀스택
  - 의존성: Phase 6 완료
  - 이벤트별 간단한 공지사항 CRUD
  - 공지 등록 시 참여자 알림

- **TASK-036: 고급 검색/필터링 및 소셜 기능**
  - 담당: 풀스택
  - 의존성: Phase 6 완료
  - 날짜 범위 기반 이벤트 검색
  - 장소 기반 검색
  - 프로필 상세 관리 (아바타 커스터마이징, 자기소개, 관심사)
  - 설정 기능 (테마, 언어, 알림 설정)
