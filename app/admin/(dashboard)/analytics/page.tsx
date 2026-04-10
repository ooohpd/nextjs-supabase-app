import { TrendingUp, Users, BarChart2 } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { AnalyticsCharts } from "@/components/analytics-charts";

/**
 * 요약 지표 카드 데이터
 */
const SUMMARY_METRICS = [
  {
    label: "총 이벤트 수",
    value: 128,
    unit: "개",
    icon: TrendingUp,
    colorClass: "text-emerald-600",
    bgClass: "bg-emerald-100 dark:bg-emerald-900/30",
  },
  {
    label: "총 사용자 수",
    value: 342,
    unit: "명",
    icon: Users,
    colorClass: "text-blue-600",
    bgClass: "bg-blue-100 dark:bg-blue-900/30",
  },
  {
    label: "평균 참여자 수",
    value: 4.2,
    unit: "명/이벤트",
    icon: BarChart2,
    colorClass: "text-purple-600",
    bgClass: "bg-purple-100 dark:bg-purple-900/30",
  },
];

/**
 * 관리자 통계 분석 페이지 (Server Component)
 * 차트는 클라이언트 컴포넌트(AnalyticsCharts)로 분리되어 있습니다.
 */
export default function AdminAnalyticsPage() {
  return (
    <div className="space-y-8">
      {/* 페이지 헤더 */}
      <PageHeader
        title="통계 분석"
        description="플랫폼 이벤트 및 사용자 증가 현황을 확인합니다"
      />

      {/* 주요 지표 요약 카드 3개 */}
      <section>
        <h2 className="text-muted-foreground mb-4 text-sm font-semibold tracking-wider uppercase">
          주요 지표 요약
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {SUMMARY_METRICS.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.label}>
                <CardContent className="flex items-center gap-4 p-6">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${metric.bgClass}`}
                  >
                    <Icon className={`h-6 w-6 ${metric.colorClass}`} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {metric.value.toLocaleString()}
                      <span className="text-muted-foreground ml-1 text-sm font-normal">
                        {metric.unit}
                      </span>
                    </p>
                    <p className="text-muted-foreground text-sm">
                      {metric.label}
                    </p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 차트 영역 (클라이언트 컴포넌트) */}
      <section>
        <h2 className="text-muted-foreground mb-4 text-sm font-semibold tracking-wider uppercase">
          추이 그래프
        </h2>
        <AnalyticsCharts />
      </section>
    </div>
  );
}
