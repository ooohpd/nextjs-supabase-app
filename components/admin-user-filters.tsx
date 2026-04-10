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
import { type UserRole } from "@/types";

/**
 * 사용자 역할 필터 옵션
 */
const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "user", label: "일반 사용자" },
  { value: "admin", label: "관리자" },
];

interface AdminUserFiltersProps {
  defaultSearch?: string;
  defaultRole?: UserRole | "all";
}

/**
 * 관리자 사용자 필터 컴포넌트 (클라이언트)
 * 검색어 및 역할 변경 시 URL searchParams를 업데이트합니다.
 */
export function AdminUserFilters({
  defaultSearch = "",
  defaultRole = "all",
}: AdminUserFiltersProps) {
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
        placeholder="이름 또는 이메일 검색..."
        defaultValue={defaultSearch}
        className="sm:max-w-xs"
        onChange={(e) => {
          updateParams({ search: e.target.value });
        }}
      />

      {/* 역할 필터 셀렉트 */}
      <Select
        defaultValue={defaultRole}
        onValueChange={(value) => updateParams({ role: value })}
      >
        <SelectTrigger className="w-full sm:w-[160px]">
          <SelectValue placeholder="역할 선택" />
        </SelectTrigger>
        <SelectContent>
          {ROLE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
