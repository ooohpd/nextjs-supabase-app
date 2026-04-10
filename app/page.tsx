import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Calendar, Share2, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { GoogleLoginButton } from "@/components/google-login-button";

/**
 * 로그인 여부 확인 후 리다이렉트 처리
 * cookies()를 사용하므로 Suspense 내부 async 컴포넌트로 분리
 */
async function AuthRedirect() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims) {
    redirect("/events");
  }
  return null;
}

/**
 * Gather 랜딩 페이지
 * - 로그인한 사용자는 /events로 자동 리다이렉트
 * - 미로그인 사용자에게 서비스 소개 표시
 */
export default function Home() {
  return (
    <main className="bg-background flex min-h-screen flex-col">
      {/* 인증 확인 및 리다이렉트 (Suspense로 감싸 동적 데이터 격리) */}
      <Suspense fallback={null}>
        <AuthRedirect />
      </Suspense>

      {/* Hero 섹션 */}
      <section className="flex flex-1 flex-col items-center justify-center px-4 py-20">
        <div className="w-full max-w-lg text-center">
          {/* 로고 */}
          <div className="mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 shadow-lg">
            <span className="text-2xl font-black text-white">G</span>
          </div>

          {/* 서비스명 */}
          <h1 className="text-foreground mb-4 text-4xl font-black tracking-tight">
            Gather
          </h1>

          {/* 메인 카피 */}
          <p className="text-foreground mb-3 text-2xl leading-snug font-bold">
            초대 링크 하나로
            <br />
            완성되는 이벤트
          </p>

          {/* 부제목 */}
          <p className="text-muted-foreground mb-10 text-base">
            복잡한 설정 없이 이벤트를 만들고,
            <br />
            링크 하나로 모두를 초대하세요.
          </p>

          {/* CTA 버튼 */}
          <div className="mx-auto max-w-xs">
            <GoogleLoginButton label="Google로 시작하기" />
          </div>
        </div>
      </section>

      {/* Features 섹션 */}
      <section className="bg-muted/40 px-4 py-16">
        <div className="mx-auto max-w-lg">
          <h2 className="text-foreground mb-8 text-center text-xl font-bold">
            왜 Gather인가요?
          </h2>
          <div className="flex flex-col gap-4">
            <FeatureCard
              icon={<Calendar className="h-6 w-6 text-emerald-500" />}
              title="이벤트 생성"
              description="제목, 날짜, 장소를 입력하면 끝"
            />
            <FeatureCard
              icon={<Share2 className="h-6 w-6 text-emerald-500" />}
              title="초대 링크 공유"
              description="카카오톡, 문자로 쉽게 공유"
            />
            <FeatureCard
              icon={<Users className="h-6 w-6 text-emerald-500" />}
              title="실시간 참여 확인"
              description="참여자 목록이 즉시 업데이트"
            />
          </div>
        </div>
      </section>

      {/* How-to 섹션 */}
      <section className="px-4 py-16">
        <div className="mx-auto max-w-lg">
          <h2 className="text-foreground mb-8 text-center text-xl font-bold">
            이렇게 사용하세요
          </h2>
          <div className="grid grid-cols-2 gap-6">
            {/* 주최자 플로우 */}
            <div>
              <h3 className="mb-4 text-center text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                주최자
              </h3>
              <div className="flex flex-col gap-3">
                <HowToStep step={1} label="이벤트 생성" />
                <HowToStep step={2} label="링크 복사" />
                <HowToStep step={3} label="카톡으로 공유" />
                <HowToStep step={4} label="참여자 확인" />
              </div>
            </div>
            {/* 참여자 플로우 */}
            <div>
              <h3 className="mb-4 text-center text-sm font-semibold text-amber-600 dark:text-amber-400">
                참여자
              </h3>
              <div className="flex flex-col gap-3">
                <HowToStep step={1} label="링크 클릭" color="amber" />
                <HowToStep step={2} label="구글 로그인" color="amber" />
                <HowToStep step={3} label="참여 확정" color="amber" />
                <HowToStep step={4} label="이벤트 당일 참석" color="amber" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 하단 푸터 */}
      <footer className="border-t py-8 text-center">
        <p className="text-muted-foreground text-xs">
          © 2026 Gather. 모든 권리 보유.
        </p>
      </footer>
    </main>
  );
}

/** 기능 카드 컴포넌트 */
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="bg-background flex items-center gap-4 rounded-xl border p-4 shadow-sm">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
        {icon}
      </div>
      <div>
        <h3 className="text-foreground font-semibold">{title}</h3>
        <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>
      </div>
    </div>
  );
}

/** How-to 단계 컴포넌트 */
function HowToStep({
  step,
  label,
  color = "emerald",
}: {
  step: number;
  label: string;
  color?: "emerald" | "amber";
}) {
  const colorClass =
    color === "amber" ? "bg-amber-500 text-white" : "bg-emerald-500 text-white";

  return (
    <div className="flex items-center gap-2.5">
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colorClass}`}
      >
        {step}
      </span>
      <span className="text-foreground text-xs">{label}</span>
    </div>
  );
}
