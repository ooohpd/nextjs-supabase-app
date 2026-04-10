import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { GoogleLoginButton } from "@/components/google-login-button";

interface SearchParams {
  error?: string;
}

/**
 * 에러 메시지 텍스트 변환
 */
function getErrorMessage(error: string): string {
  switch (error) {
    case "unauthorized":
      return "관리자 권한이 없습니다. 올바른 계정으로 다시 시도해주세요.";
    case "auth_failed":
      return "인증에 실패했습니다. 다시 시도해주세요.";
    default:
      return "오류가 발생했습니다. 다시 시도해주세요.";
  }
}

/**
 * 인증 상태 확인 및 리다이렉트 처리 (Suspense 내부)
 * getClaims()가 동적 데이터(쿠키)를 읽으므로 Suspense 경계 안에서 실행합니다.
 */
async function AuthRedirectCheck() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  if (data?.claims) {
    redirect("/admin/dashboard");
  }

  return null;
}

/**
 * 에러 배너 (searchParams 소비, Suspense 내부)
 */
async function ErrorBanner({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { error } = await searchParams;
  if (!error) return null;

  return (
    <div className="bg-destructive/10 text-destructive rounded-md px-4 py-3 text-center text-sm">
      {getErrorMessage(error)}
    </div>
  );
}

/**
 * 관리자 로그인 페이지
 * 이미 로그인된 admin 사용자는 대시보드로 리다이렉트합니다.
 * cacheComponents 환경에서 동적 데이터는 Suspense 경계 안에서 처리합니다.
 */
export default function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="bg-muted/30 flex min-h-screen flex-col items-center justify-center px-4">
      {/* 인증 확인 — Suspense 경계 내에서 쿠키 접근 */}
      <Suspense>
        <AuthRedirectCheck />
      </Suspense>

      <div className="w-full max-w-[400px]">
        {/* 로고 및 브랜드 영역 */}
        <div className="mb-8 flex flex-col items-center gap-2">
          <span className="text-primary text-3xl font-bold tracking-tight">
            Gather
          </span>
          <span className="text-muted-foreground text-sm">관리자 포털</span>
        </div>

        {/* 로그인 카드 */}
        <Card>
          <CardHeader className="text-center">
            <CardTitle className="text-xl">관리자 로그인</CardTitle>
            <CardDescription>
              Google 계정으로 관리자 로그인합니다.
              <br />
              관리자 권한이 있는 계정만 접근 가능합니다.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {/* 에러 메시지 — Suspense 경계 내에서 searchParams 소비 */}
            <Suspense>
              <ErrorBanner searchParams={searchParams} />
            </Suspense>

            {/* Google OAuth 로그인 버튼 */}
            <GoogleLoginButton
              label="Google 계정으로 관리자 로그인"
              redirectTo="/admin/dashboard"
            />
          </CardContent>
        </Card>

        {/* 하단 안내 */}
        <p className="text-muted-foreground mt-6 text-center text-xs">
          관리자 계정 문의는 시스템 관리자에게 연락하세요.
        </p>
      </div>
    </div>
  );
}
