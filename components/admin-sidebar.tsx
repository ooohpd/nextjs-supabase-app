"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  BarChart3,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/** 관리자 사이드바 메뉴 설정 */
const SIDEBAR_ITEMS = [
  {
    label: "대시보드",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "이벤트 관리",
    href: "/admin/events",
    icon: CalendarDays,
  },
  {
    label: "사용자 관리",
    href: "/admin/users",
    icon: Users,
  },
  {
    label: "통계",
    href: "/admin/analytics",
    icon: BarChart3,
  },
];

/**
 * 관리자 페이지 사이드바 컴포넌트
 * 너비 240px(w-60), 화면 좌측에 고정됩니다.
 * 활성 메뉴는 Emerald 500 배경으로 표시됩니다.
 */
export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-background fixed top-0 left-0 z-40 flex h-screen w-60 flex-col border-r">
      {/* 로고 영역 (64px) */}
      <div className="flex h-16 items-center border-b px-6">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <span className="text-primary text-lg font-bold">Gather</span>
          <span className="text-muted-foreground text-xs">관리자</span>
        </Link>
      </div>

      {/* 메뉴 영역 */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* 하단 로그아웃 버튼 */}
      <div className="border-t p-3">
        <Button
          variant="ghost"
          className="text-muted-foreground hover:text-foreground w-full justify-start gap-3"
        >
          <LogOut className="h-4 w-4" />
          로그아웃
        </Button>
      </div>
    </aside>
  );
}
