"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { type EventStatus } from "@/types";

/**
 * 이벤트 상태 필터 옵션
 */
const STATUS_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "upcoming", label: "예정" },
  { value: "ongoing", label: "진행 중" },
  { value: "ended", label: "종료" },
];

interface AdminEventFiltersProps {
  defaultSearch?: string;
  defaultStatus?: EventStatus | "all";
}

/**
 * 관리자 이벤트 필터 컴포넌트 (클라이언트)
 * 검색어 및 상태 변경 시 URL searchParams를 업데이트합니다.
 */
export function AdminEventFilters({
  defaultSearch = "",
  defaultStatus = "all",
}: AdminEventFiltersProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /** URL searchParams를 업데이트하는 헬퍼 함수 */
  const updateParams = useCallback(
    (updates: Record<string, string>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value && value !== "all") {
          params.set(key, value);
        } else {
          params.delete(key);
        }
      });
      // 필터 변경 시 첫 페이지로 이동
      params.delete("page");
      router.push(`${pathname}?${params.toString()}`);
    },
    [router, pathname, searchParams]
  );

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      {/* 검색 인풋 */}
      <Input
        type="search"
        placeholder="제목 또는 주최자 검색..."
        defaultValue={defaultSearch}
        className="sm:max-w-xs"
        onChange={(e) => {
          // 디바운스 없이 바로 업데이트 (실용적인 UX)
          updateParams({ search: e.target.value });
        }}
      />

      {/* 상태 필터 셀렉트 */}
      <Select
        defaultValue={defaultStatus}
        onValueChange={(value) => updateParams({ status: value })}
      >
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="상태 선택" />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
