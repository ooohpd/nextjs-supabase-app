"use client";

import { useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * 기간 옵션 타입
 */
type PeriodOption = "7" | "30" | "90";

/**
 * 차트 데이터 타입
 */
interface ChartDataPoint {
  date: string;
  count: number;
}

/**
 * 최근 7일 이벤트 생성 추이 더미 데이터
 */
const EVENT_TREND_7D: ChartDataPoint[] = [
  { date: "04/04", count: 5 },
  { date: "04/05", count: 8 },
  { date: "04/06", count: 3 },
  { date: "04/07", count: 12 },
  { date: "04/08", count: 7 },
  { date: "04/09", count: 15 },
  { date: "04/10", count: 9 },
];

/**
 * 최근 30일 이벤트 생성 추이 더미 데이터 (샘플)
 */
const EVENT_TREND_30D: ChartDataPoint[] = Array.from(
  { length: 30 },
  (_, i) => ({
    date: `03/${String(11 + i).padStart(2, "0")}`,
    count: Math.floor(Math.random() * 15) + 2,
  })
);

/**
 * 최근 90일 이벤트 생성 추이 더미 데이터 (샘플)
 */
const EVENT_TREND_90D: ChartDataPoint[] = Array.from(
  { length: 90 },
  (_, i) => ({
    date: `${String(Math.floor(i / 30) + 1).padStart(2, "0")}/${String((i % 30) + 1).padStart(2, "0")}`,
    count: Math.floor(Math.random() * 20) + 1,
  })
);

/**
 * 최근 7일 사용자 증가 추이 더미 데이터
 */
const USER_TREND_7D: ChartDataPoint[] = [
  { date: "04/04", count: 12 },
  { date: "04/05", count: 8 },
  { date: "04/06", count: 15 },
  { date: "04/07", count: 5 },
  { date: "04/08", count: 20 },
  { date: "04/09", count: 18 },
  { date: "04/10", count: 23 },
];

/**
 * 최근 30일 사용자 증가 추이 더미 데이터
 */
const USER_TREND_30D: ChartDataPoint[] = Array.from({ length: 30 }, (_, i) => ({
  date: `03/${String(11 + i).padStart(2, "0")}`,
  count: Math.floor(Math.random() * 25) + 5,
}));

/**
 * 최근 90일 사용자 증가 추이 더미 데이터
 */
const USER_TREND_90D: ChartDataPoint[] = Array.from({ length: 90 }, (_, i) => ({
  date: `${String(Math.floor(i / 30) + 1).padStart(2, "0")}/${String((i % 30) + 1).padStart(2, "0")}`,
  count: Math.floor(Math.random() * 30) + 3,
}));

/** 기간별 데이터 맵 */
const EVENT_DATA_MAP: Record<PeriodOption, ChartDataPoint[]> = {
  "7": EVENT_TREND_7D,
  "30": EVENT_TREND_30D,
  "90": EVENT_TREND_90D,
};

const USER_DATA_MAP: Record<PeriodOption, ChartDataPoint[]> = {
  "7": USER_TREND_7D,
  "30": USER_TREND_30D,
  "90": USER_TREND_90D,
};

/** 툴팁 커스텀 스타일 */
const CustomTooltipStyle = {
  backgroundColor: "white",
  border: "1px solid #e5e7eb",
  borderRadius: "8px",
  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
  padding: "8px 12px",
  fontSize: "13px",
};

/**
 * 통계 분석 차트 컴포넌트 (클라이언트)
 * recharts의 LineChart를 사용하여 이벤트/사용자 추이를 시각화합니다.
 */
export function AnalyticsCharts() {
  const [period, setPeriod] = useState<PeriodOption>("7");

  const eventData = EVENT_DATA_MAP[period];
  const userData = USER_DATA_MAP[period];

  const periodLabel =
    period === "7" ? "최근 7일" : period === "30" ? "최근 30일" : "최근 90일";

  return (
    <div className="space-y-6">
      {/* 기간 선택 */}
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">기간 선택</p>
        <Select
          value={period}
          onValueChange={(value) => setPeriod(value as PeriodOption)}
        >
          <SelectTrigger className="w-[140px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">최근 7일</SelectItem>
            <SelectItem value="30">최근 30일</SelectItem>
            <SelectItem value="90">최근 90일</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* 이벤트 생성 추이 차트 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            이벤트 생성 추이
            <span className="text-muted-foreground ml-2 text-sm font-normal">
              ({periodLabel})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={eventData}
              margin={{ top: 4, right: 16, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                // 데이터가 많으면 일부 레이블 생략
                interval={period === "90" ? 9 : period === "30" ? 4 : 0}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={CustomTooltipStyle}
                labelStyle={{ color: "#374151", fontWeight: 600 }}
                formatter={(value) => [`${value}개`, "이벤트"]}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={period === "7" ? { r: 4, fill: "#10b981" } : false}
                activeDot={{ r: 6, fill: "#10b981" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* 사용자 증가 추이 차트 */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            사용자 증가 추이
            <span className="text-muted-foreground ml-2 text-sm font-normal">
              ({periodLabel})
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <LineChart
              data={userData}
              margin={{ top: 4, right: 16, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                interval={period === "90" ? 9 : period === "30" ? 4 : 0}
              />
              <YAxis
                tick={{ fontSize: 12, fill: "#6b7280" }}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
              <Tooltip
                contentStyle={CustomTooltipStyle}
                labelStyle={{ color: "#374151", fontWeight: 600 }}
                formatter={(value) => [`${value}명`, "신규 사용자"]}
              />
              <Line
                type="monotone"
                dataKey="count"
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={period === "7" ? { r: 4, fill: "#3b82f6" } : false}
                activeDot={{ r: 6, fill: "#3b82f6" }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
