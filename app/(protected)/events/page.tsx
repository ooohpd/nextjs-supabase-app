import Link from "next/link";
import { Plus, CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { EventCard } from "@/components/event-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getDummyEventsWithParticipants,
  getParticipantCount,
} from "@/lib/dummy-data";
import { type EventStatus } from "@/types";

/** 탭 설정 */
const TABS: { value: EventStatus | "all"; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "upcoming", label: "예정" },
  { value: "ongoing", label: "진행 중" },
  { value: "ended", label: "종료" },
];

/**
 * 내 이벤트 목록 페이지
 * 더미 데이터를 기반으로 상태별 탭 필터링 UI를 표시합니다.
 */
export default function EventsPage() {
  // TODO: Phase 4에서 실제 Supabase 쿼리로 교체
  const eventsWithParticipants = getDummyEventsWithParticipants();

  return (
    <div className="relative mx-auto max-w-lg px-4 pt-6 pb-24">
      <PageHeader
        title="내 이벤트"
        description="참여하거나 주최한 이벤트 목록입니다"
      />

      <div className="mt-6">
        <Tabs defaultValue="all">
          {/* 탭 헤더 */}
          <TabsList className="w-full">
            {TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value} className="flex-1">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* 전체 탭 */}
          <TabsContent value="all" className="mt-4">
            <EventList
              events={eventsWithParticipants}
              emptyMessage="이벤트가 없습니다"
            />
          </TabsContent>

          {/* 상태별 탭 */}
          {(["upcoming", "ongoing", "ended"] as EventStatus[]).map((status) => {
            const filtered = eventsWithParticipants.filter(
              (e) => e.status === status
            );
            const statusLabel: Record<EventStatus, string> = {
              upcoming: "예정된",
              ongoing: "진행 중인",
              ended: "종료된",
            };
            return (
              <TabsContent key={status} value={status} className="mt-4">
                <EventList
                  events={filtered}
                  emptyMessage={`${statusLabel[status]} 이벤트가 없습니다`}
                />
              </TabsContent>
            );
          })}
        </Tabs>
      </div>

      {/* 플로팅 새 이벤트 버튼 */}
      <Link
        href="/events/new"
        className="fixed right-4 bottom-20 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500 shadow-lg transition-transform hover:scale-105 hover:bg-emerald-600 active:scale-95"
        aria-label="새 이벤트 만들기"
      >
        <Plus className="h-7 w-7 text-white" strokeWidth={2.5} />
      </Link>
    </div>
  );
}

/**
 * 이벤트 목록 렌더링 서브컴포넌트
 */
function EventList({
  events,
  emptyMessage,
}: {
  events: ReturnType<typeof getDummyEventsWithParticipants>;
  emptyMessage: string;
}) {
  if (events.length === 0) {
    return (
      <EmptyState
        icon={<CalendarDays className="h-12 w-12" />}
        title={emptyMessage}
        description="새 이벤트를 만들거나 초대 링크로 참여해보세요"
        action={{ label: "이벤트 만들기", href: "/events/new" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {events.map((event) => (
        <EventCard
          key={event.id}
          event={event}
          participantCount={getParticipantCount(event.id)}
        />
      ))}
    </div>
  );
}
