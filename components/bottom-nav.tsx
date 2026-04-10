"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, PlusCircle, User } from "lucide-react";
import { cn } from "@/lib/utils";

/** 하단 네비게이션 탭 설정 */
const NAV_ITEMS = [
  {
    label: "내 이벤트",
    href: "/events",
    icon: CalendarDays,
  },
  {
    label: "새 이벤트",
    href: "/events/new",
    icon: PlusCircle,
  },
  {
    label: "프로필",
    href: "/profile",
    icon: User,
  },
];

/**
 * 모바일 하단 고정 네비게이션 컴포넌트
 * 높이 64px, 화면 하단에 고정됩니다.
 * 현재 경로와 일치하는 탭은 Emerald 500으로 하이라이트됩니다.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="bg-background fixed right-0 bottom-0 left-0 z-50 h-16 border-t">
      <ul className="flex h-full items-center justify-around px-2">
        {NAV_ITEMS.map((item) => {
          // 현재 경로가 탭 경로로 시작하면 활성 상태
          const isActive = pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2 text-xs font-medium transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className={cn("h-5 w-5", isActive && "text-primary")} />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
