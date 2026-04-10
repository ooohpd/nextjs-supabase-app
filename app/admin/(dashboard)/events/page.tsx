import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { AdminEventFilters } from "@/components/admin-event-filters";
import { AdminEventDeleteButton } from "@/components/admin-event-delete-button";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { dummyEvents, dummyUsers, getParticipantCount } from "@/lib/dummy-data";
import { type EventStatus } from "@/types";

/** 페이지당 이벤트 수 */
const PAGE_SIZE = 20;

interface SearchParams {
  search?: string;
  status?: EventStatus | "all";
  sortBy?: "event_date" | "participants";
  sortOrder?: "asc" | "desc";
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
 * 이벤트 테이블 컨텐츠 (데이터 처리 및 렌더링)
 * Suspense 경계 내부에서 searchParams를 소비합니다.
 */
async function EventsTableContent({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { search, status, sortBy, sortOrder, page } = await searchParams;

  const currentPage = Math.max(1, Number(page) || 1);
  const currentSortOrder = sortOrder === "asc" ? "asc" : "desc";

  // 더미 데이터 필터링
  let filteredEvents = dummyEvents.map((event) => ({
    ...event,
    creator: dummyUsers.find((u) => u.id === event.created_by),
    participantCount: getParticipantCount(event.id),
  }));

  // 검색 필터 적용
  if (search) {
    const lowerSearch = search.toLowerCase();
    filteredEvents = filteredEvents.filter(
      (e) =>
        e.title.toLowerCase().includes(lowerSearch) ||
        e.creator?.name.toLowerCase().includes(lowerSearch)
    );
  }

  // 상태 필터 적용
  if (status && status !== "all") {
    filteredEvents = filteredEvents.filter((e) => e.status === status);
  }

  // 정렬 적용
  if (sortBy === "participants") {
    filteredEvents.sort((a, b) =>
      currentSortOrder === "asc"
        ? a.participantCount - b.participantCount
        : b.participantCount - a.participantCount
    );
  } else {
    // 기본값: 날짜 정렬
    filteredEvents.sort((a, b) =>
      currentSortOrder === "asc"
        ? new Date(a.event_date).getTime() - new Date(b.event_date).getTime()
        : new Date(b.event_date).getTime() - new Date(a.event_date).getTime()
    );
  }

  // 페이지네이션
  const totalCount = filteredEvents.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedEvents = filteredEvents.slice(
    (safeCurrentPage - 1) * PAGE_SIZE,
    safeCurrentPage * PAGE_SIZE
  );

  /** 정렬 링크 URL 생성 */
  function sortLink(field: "event_date" | "participants") {
    const newOrder =
      sortBy === field && currentSortOrder === "asc" ? "desc" : "asc";
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "all") params.set("status", status);
    params.set("sortBy", field);
    params.set("sortOrder", newOrder);
    return `/admin/events?${params.toString()}`;
  }

  /** 페이지 링크 URL 생성 */
  function pageLink(pageNum: number) {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status && status !== "all") params.set("status", status);
    if (sortBy) params.set("sortBy", sortBy);
    if (sortOrder) params.set("sortOrder", sortOrder);
    params.set("page", String(pageNum));
    return `/admin/events?${params.toString()}`;
  }

  return (
    <>
      {/* 총 이벤트 수 */}
      <p className="text-muted-foreground text-sm">
        전체 {totalCount.toLocaleString()}개의 이벤트
      </p>

      {/* 이벤트 테이블 */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>제목</TableHead>
              <TableHead>주최자</TableHead>
              {/* 날짜 정렬 컬럼 */}
              <TableHead>
                <Link
                  href={sortLink("event_date")}
                  className="hover:text-foreground flex items-center gap-1"
                >
                  날짜
                  {sortBy === "event_date" && (
                    <span className="text-xs">
                      {currentSortOrder === "asc" ? "▲" : "▼"}
                    </span>
                  )}
                </Link>
              </TableHead>
              {/* 참여자 수 정렬 컬럼 */}
              <TableHead>
                <Link
                  href={sortLink("participants")}
                  className="hover:text-foreground flex items-center gap-1"
                >
                  참여자 수
                  {sortBy === "participants" && (
                    <span className="text-xs">
                      {currentSortOrder === "asc" ? "▲" : "▼"}
                    </span>
                  )}
                </Link>
              </TableHead>
              <TableHead>상태</TableHead>
              <TableHead>생성일</TableHead>
              <TableHead className="w-10 text-right">액션</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {pagedEvents.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-muted-foreground py-12 text-center"
                >
                  검색 결과가 없습니다.
                </TableCell>
              </TableRow>
            ) : (
              pagedEvents.map((event) => (
                <TableRow key={event.id}>
                  {/* 이벤트 제목 — 상세 페이지 링크 */}
                  <TableCell className="font-medium">
                    <Link
                      href={`/events/${event.id}`}
                      className="hover:underline"
                    >
                      {event.title}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {event.creator?.name ?? "-"}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(event.event_date)}
                  </TableCell>
                  <TableCell className="text-center">
                    {event.participantCount}명
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={event.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(event.created_at)}
                  </TableCell>
                  <TableCell className="text-right">
                    <AdminEventDeleteButton
                      eventId={event.id}
                      eventTitle={event.title}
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
            {Math.min(safeCurrentPage * PAGE_SIZE, totalCount)} / {totalCount}개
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
function EventsTableSkeleton() {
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
async function EventsFiltersShell({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const { search, status } = await searchParams;
  return (
    <AdminEventFilters defaultSearch={search} defaultStatus={status ?? "all"} />
  );
}

/**
 * 관리자 이벤트 관리 페이지 (Server Component)
 * searchParams 기반 검색/필터/정렬/페이지네이션을 지원합니다.
 * Suspense 경계를 통해 동적 콘텐츠와 정적 셸을 분리합니다.
 */
export default function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  return (
    <div className="space-y-6">
      {/* 페이지 헤더 */}
      <PageHeader title="이벤트 관리" />

      {/* 필터/검색 바 — Suspense 경계 내에서 searchParams 소비 */}
      <Suspense>
        <EventsFiltersShell searchParams={searchParams} />
      </Suspense>

      {/* 테이블 — Suspense 경계로 동적 데이터 처리 */}
      <Suspense fallback={<EventsTableSkeleton />}>
        <EventsTableContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
