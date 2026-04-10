import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { AdminUserFilters } from "@/components/admin-user-filters";
import { AdminUserDeleteButton } from "@/components/admin-user-delete-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { dummyUsers, dummyEvents } from "@/lib/dummy-data";
import { type UserRole } from "@/types";

/** 페이지당 사용자 수 */
const PAGE_SIZE = 20;

/** 더미: 현재 로그인 사용자 ID (실제 구현 시 Supabase auth에서 가져옴) */
const CURRENT_USER_ID = "user-010";

interface SearchParams {
  search?: string;
  role?: UserRole | "all";
  page?: string;
}

/**
 * 날짜 문자열을 한국어 형식으로 변환합니다.
 */
function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

/**
 * 이름 이니셜을 추출합니다 (Avatar fallback용)
 */
function getInitials(name: string): string {
  return name.slice(0, 2);
}

/**
 * 역할 뱃지 컴포넌트
 */
function RoleBadge({ role }: { role: UserRole }) {
  if (role === "admin") {
    return (
      <Badge className="bg-red-100 text-red-700 hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400">
        관리자
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="text-muted-foreground">
      일반 사용자
    </Badge>
  );
}

/**
 * 사용자 테이블 컨텐츠 (데이터 처리 및 렌더링)
 * Suspense 경계 내부에서 searchParams를 소비합니다.
 */
async function UsersTableContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { search, role, page } = await searchParams;

  const currentPage = Math.max(1, Number(page) || 1);

  // 사용자별 생성 이벤트 수 계산
  const userEventCounts = dummyUsers.reduce<Record<string, number>>(
    (acc, user) => {
      acc[user.id] = dummyEvents.filter((e) => e.created_by === user.id).length;
      return acc;
    },
    {}
  );

  // 더미 데이터 필터링
  let filteredUsers = dummyUsers.map((user) => ({
    ...user,
    createdEventCount: userEventCounts[user.id] ?? 0,
    // 더미: 참여 이벤트 수는 생성 수 + 고정값으로 시뮬레이션
    joinedEventCount: (userEventCounts[user.id] ?? 0) + 2,
  }));

  // 검색 필터
  if (search) {
    const lowerSearch = search.toLowerCase();
    filteredUsers = filteredUsers.filter(
      (u) =>
        u.name.toLowerCase().includes(lowerSearch) ||
        u.email.toLowerCase().includes(lowerSearch)
    );
  }

  // 역할 필터
  if (role && role !== "all") {
    filteredUsers = filteredUsers.filter((u) => u.role === role);
  }

  // 페이지네이션
  const totalCount = filteredUsers.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedUsers = filteredUsers.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  /** 페이지 링크 URL 생성 */
  function pageLink(pageNum: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (role && role !== "all") params.set("role", role);
    params.set("page", String(pageNum));
    return `/admin/users?${params.toString()}`;
  }

  return (
    <>
      {/* 총 사용자 수 */}
      <p className="text-muted-foreground text-sm">
        전체 {totalCount.toLocaleString()}명의 사용자
      </p>

      {/* 사용자 테이블 */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>사용자</TableHead>
              <TableHead>이메일</TableHead>
              <TableHead>역할</TableHead>
              <TableHead>가입일</TableHead>
              <TableHead className="text-center">생성 이벤트</TableHead>
              <TableHead className="text-center">참여 이벤트</TableHead>
              <TableHead className="w-10 text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedUsers.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-muted-foreground py-12 text-center"
                >
                  검색 결과가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              pagedUsers.map((user) => (
                <TableRow key={user.id}>
                  {/* 프로필: Avatar + 이름 */}
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar size="sm">
                        {user.avatar_url && (
                          <AvatarImage src={user.avatar_url} alt={user.name} />
                        )}
                        <AvatarFallback className="text-xs">
                          {getInitials(user.name)}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{user.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.email}
                  </TableCell>
                  <TableCell>
                    <RoleBadge role={user.role} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(user.created_at)}
                  </TableCell>
                  <TableCell className="text-center">
                    {user.createdEventCount}개
                  </TableCell>
                  <TableCell className="text-center">
                    {user.joinedEventCount}개
                  </TableCell>
                  <TableCell className="text-right">
                    <AdminUserDeleteButton
                      userId={user.id}
                      userName={user.name}
                      currentUserId={CURRENT_USER_ID}
                    />
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* 페이지네이션 */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-muted-foreground text-sm">
            {(safeCurrentPage - 1) * PAGE_SIZE + 1}–
            {Math.min(safeCurrentPage * PAGE_SIZE, totalCount)} / {totalCount}명
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage <= 1}
              asChild={safeCurrentPage > 1}
            >
              {safeCurrentPage > 1 ? (
                <Link href={pageLink(safeCurrentPage - 1)}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  이전
                </Link>
              ) : (
                <span>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  이전
                </span>
              )}
            </Button>
            <span className="text-sm font-medium">
              {safeCurrentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={safeCurrentPage >= totalPages}
              asChild={safeCurrentPage < totalPages}
            >
              {safeCurrentPage < totalPages ? (
                <Link href={pageLink(safeCurrentPage + 1)}>
                  다음
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Link>
              ) : (
                <span>
                  다음
                  <ChevronRight className="ml-1 h-4 w-4" />
                </span>
              )}
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

/**
 * 테이블 로딩 스켈레톤
 */
function UsersTableSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-4 w-48" />
      <div className="rounded-md border">
        <div className="space-y-3 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 필터 영역 — searchParams를 Suspense 경계 내에서 소비합니다.
 */
async function UsersFiltersShell({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { search, role } = await searchParams;
  return (
    <AdminUserFilters defaultSearch={search} defaultRole={role ?? "all"} />
  );
}

/**
 * 관리자 사용자 관리 페이지 (Server Component)
 * searchParams 기반 검색/필터/페이지네이션을 지원합니다.
 * Suspense 경계를 통해 동적 콘텐츠와 정적 셸을 분리합니다.
 */
export default function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <PageHeader title="사용자 관리" />

      {/* 필터/검색 바 — Suspense 경계 내에서 searchParams 소비 */}
      <Suspense>
        <UsersFiltersShell searchParams={searchParams} />
      </Suspense>

      {/* 테이블 — Suspense 경계로 동적 데이터 처리 */}
      <Suspense fallback={<UsersTableSkeleton />}>
        <UsersTableContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
