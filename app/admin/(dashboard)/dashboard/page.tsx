import Link from "next/link";
import { Suspense } from "react";
import {
  Calendar,
  TrendingUp,
  BarChart,
  List,
  UserPlus,
  Users,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CurrentDate } from "@/components/current-date";

/**
 * 대시보드 지표 카드 데이터 타입
 */
interface MetricCardData {
  label: string;
  value: number;
  icon: React.ElementType;
  colorClass: string;
  bgClass: string;
}

/**
 * 빠른 링크 카드 데이터 타입
 */
interface QuickLinkData {
  label: string;
  description: string;
  href: string;
  icon: React.ElementType;
}

/**
 * 대시보드 통계 더미 데이터
 */
const METRICS: MetricCardData[] = [
  {
    label: "오늘 생성된 이벤트",
    value: 3,
    icon: Calendar,
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  {
    label: "이번 주 이벤트",
    value: 12,
    icon: TrendingUp,
    colorClass: "text-blue-600",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
  },
  {
    label: "이번 달 이벤트",
    value: 45,
    icon: BarChart,
    colorClass: "text-purple-600",
    bgClass: "bg-purple-100 dark:bg-purple-900/30",
  },
  {
    label: "전체 이벤트",
    value: 128,
    icon: List,
    colorClass: "text-orange-600",
    bgClass: "bg-orange-100 dark:bg-orange-900/30",
  },
  {
    label: "오늘 신규 사용자",
    value: 5,
    icon: UserPlus,
    colorClass: "text-pink-600",
    bgClass: "bg-pink-100 dark:bg-pink-900/30",
  },
  {
    label: "이번 주 신규 사용자",
    value: 23,
    icon: Users,
    colorClass: "text-indigo-600",
    bgClass: "bg-indigo-100 dark:bg-indigo-900/30",
  },
  {
    label: "전체 사용자",
    value: 342,
    icon: Users,
    colorClass: "text-teal-600",
    bgClass: "bg-teal-100 dark:bg-teal-900/30",
  },
];

/**
 * 빠른 링크 더미 데이터
 */
const QUICK_LINKS: QuickLinkData[] = [
  {
    label: "이벤트 관리",
    description: "이벤트 목록 조회, 검색, 삭제 등 관리 기능",
    href: "/admin/events",
    icon: CalendarDays,
  },
  {
    label: "사용자 관리",
    description: "가입된 사용자 목록 조회 및 관리 기능",
    href: "/admin/users",
    icon: Users,
  },
  {
    label: "통계 분석",
    description: "이벤트 및 사용자 증가 추이 그래프 확인",
    href: "/admin/analytics",
    icon: BarChart,
  },
];

/**
 * 지표 카드 컴포넌트
 */
function MetricCard({
  label,
  value,
  icon: Icon,
  colorClass,
  bgClass,
}: MetricCardData) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-6">
        {/* 아이콘 배경 */}
        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${bgClass}`}
        >
          <Icon className={`h-6 w-6 ${colorClass}`} />
        </div>
        {/* 수치 및 레이블 */}
        <div>
          <p className="text-2xl font-bold">{value.toLocaleString()}</p>
          <p className="text-muted-foreground text-sm">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * 관리자 대시보드 메인 페이지
 * 주요 지표와 빠른 링크를 제공합니다.
 */
export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      {/* 페이지 헤더 — 날짜는 Suspense + 클라이언트 컴포넌트로 분리 */}
      <PageHeader
        title="대시보드"
        description={
          <Suspense
            fallback={
              <span className="text-muted-foreground text-sm">
                날짜 로딩 중...
              </span>
            }
          >
            <CurrentDate />
          </Suspense>
        }
      />

      {/* 지표 카드 그리드 (2열 / md 이상 4열) */}
      <section>
        <h2 className="text-muted-foreground mb-4 text-sm font-semibold tracking-wider uppercase">
          주요 지표
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {METRICS.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      </section>

      {/* 빠른 링크 카드 */}
      <section>
        <h2 className="text-muted-foreground mb-4 text-sm font-semibold tracking-wider uppercase">
          빠른 이동
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {QUICK_LINKS.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.href} href={link.href}>
                <Card className="cursor-pointer transition-shadow hover:shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <Icon className="text-primary h-5 w-5" />
                      <ArrowRight className="text-muted-foreground h-4 w-4" />
                    </div>
                    <CardTitle className="mt-2 text-base">
                      {link.label}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground text-sm">
                      {link.description}
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
