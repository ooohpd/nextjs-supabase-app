import { Suspense } from "react";
import { AdminSidebar } from "@/components/admin-sidebar";

/**
 * 관리자 대시보드 레이아웃
 * 좌측 고정 사이드바 포함
 * AdminSidebar는 usePathname 훅 사용으로 Suspense로 감싸야 합니다.
 */
export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen">
      <Suspense
        fallback={<div className="bg-background w-60 shrink-0 border-r" />}
      >
        <AdminSidebar />
      </Suspense>
      {/* 사이드바 너비(240px)만큼 왼쪽 마진 */}
      <main className="ml-60 flex-1 p-8">{children}</main>
    </div>
  );
}
