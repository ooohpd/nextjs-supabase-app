import { Suspense } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { ProfileEditor } from "@/components/profile-editor";
import { ThemeSwitcher } from "@/components/theme-switcher";
import { LogoutButton } from "@/components/logout-button";
import { createClient } from "@/lib/supabase/server";
import { dummyUsers } from "@/lib/dummy-data";

/**
 * 날짜를 한국어 형식으로 포맷합니다.
 * 예: 2025년 1월 1일
 */
function formatJoinDate(dateString: string): string {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(dateString));
}

/**
 * Supabase 인증 정보를 가져오는 async 컴포넌트
 * cookies()를 사용하므로 Suspense 내부로 분리
 */
async function ProfileContent() {
  // Supabase에서 현재 로그인 사용자 정보 가져오기
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  // 로그인 사용자 정보가 있으면 사용, 없으면 더미 데이터 사용
  const authUser = claimsData?.claims;
  const dummyUser = dummyUsers[0]; // 더미 fallback: 김민준

  const displayName =
    authUser?.user_metadata?.full_name ??
    authUser?.user_metadata?.name ??
    dummyUser.name;
  const displayEmail = authUser?.email ?? dummyUser.email;
  const displayAvatarUrl =
    authUser?.user_metadata?.avatar_url ?? authUser?.user_metadata?.picture;
  const displayCreatedAt = authUser?.iat
    ? new Date((authUser.iat as number) * 1000).toISOString()
    : dummyUser.created_at;

  // 아바타 이니셜 (이름의 첫 글자)
  const initials = displayName ? displayName.charAt(0).toUpperCase() : "?";

  return (
    <div className="space-y-6">
      {/* 프로필 사진 + 이름/이메일 */}
      <div className="flex items-center gap-4">
        {/* 프로필 아바타 (80px) */}
        <Avatar className="h-20 w-20 shrink-0">
          <AvatarImage src={displayAvatarUrl ?? undefined} alt={displayName} />
          <AvatarFallback className="bg-emerald-100 text-xl font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="min-w-0 flex-1">
          {/* 이름 인라인 편집 (클라이언트 컴포넌트) */}
          <ProfileEditor initialName={displayName} />
          {/* 이메일 (수정 불가) */}
          <p className="text-muted-foreground mt-1 truncate text-sm">
            {displayEmail}
          </p>
        </div>
      </div>

      <Separator />

      {/* 계정 정보 섹션 */}
      <div className="space-y-4">
        <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
          계정 정보
        </h2>

        {/* 이메일 (읽기 전용) */}
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs">이메일</p>
          <p className="text-muted-foreground text-sm font-medium">
            {displayEmail}
          </p>
        </div>

        {/* 가입일 */}
        <div className="space-y-1">
          <p className="text-muted-foreground text-xs">가입일</p>
          <p className="text-sm font-medium">
            {formatJoinDate(displayCreatedAt)}
          </p>
        </div>
      </div>

      <Separator />

      {/* 설정 섹션 */}
      <div className="space-y-4">
        <h2 className="text-muted-foreground text-sm font-semibold tracking-wide uppercase">
          설정
        </h2>

        {/* 다크 모드 토글 */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">테마</span>
          <ThemeSwitcher />
        </div>
      </div>

      <Separator />

      {/* 로그아웃 버튼 */}
      <div>
        <LogoutButton />
      </div>
    </div>
  );
}

/** 프로필 로딩 스켈레톤 */
function ProfileSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-20 w-20 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <Skeleton className="h-px w-full" />
      <div className="space-y-3">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-4 w-36" />
      </div>
    </div>
  );
}

/**
 * 프로필 페이지
 * Supabase auth 정보 조회를 Suspense로 감싸 cacheComponents 호환성 확보
 * TODO: Phase 4에서 DB users 테이블과 연동
 */
export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-24">
      <PageHeader title="내 프로필" />
      <div className="mt-6">
        <Suspense fallback={<ProfileSkeleton />}>
          <ProfileContent />
        </Suspense>
      </div>
    </div>
  );
}
