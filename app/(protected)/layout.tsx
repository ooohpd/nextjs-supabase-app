import { Suspense } from "react";
import { BottomNav } from "@/components/bottom-nav";

/**
 * 인증된 사용자 전용 레이아웃
 * 모바일 하단 네비게이션 포함
 * BottomNav는 usePathname 훅 사용으로 Suspense로 감싸야 합니다.
 */
export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* 하단 네비게이션 높이(64px)만큼 여백 추가 */}
      <main className="flex-1 pb-16">{children}</main>
      <Suspense fallback={<div className="bg-background h-16 border-t" />}>
        <BottomNav />
      </Suspense>
    </div>
  );
}
