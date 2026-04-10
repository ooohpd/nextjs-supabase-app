import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Users, ArrowLeft, Pencil } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/status-badge";
import { ParticipantAvatar } from "@/components/participant-avatar";
import { ShareButtons } from "@/components/share-buttons";
import { EventDeleteButton } from "@/components/event-delete-button";
import { dummyEvents, dummyParticipants, dummyUsers } from "@/lib/dummy-data";

/**
 * 날짜를 한국어 형식으로 포맷합니다.
 * 예: 2026년 5월 10일 (일) 오후 8:00
 */
function formatKoreanDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * 이벤트 상세 콘텐츠 (params await 필요하므로 Suspense 내부 async 컴포넌트로 분리)
 */
async function EventDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // 더미 데이터에서 이벤트 찾기
  const event = dummyEvents.find((e) => e.id === id);
  if (!event) {
    notFound();
  }

  // 해당 이벤트 참여자 목록 조합
  const participants = dummyParticipants
    .filter((p) => p.event_id === event.id)
    .map((p) => ({
      ...p,
      user: dummyUsers.find((u) => u.id === p.user_id)!,
    }))
    .filter((p) => p.user !== undefined);

  // 주최자 정보
  const host = participants.find((p) => p.role === "host");

  // TODO: Phase 4에서 실제 로그인 사용자와 비교해 주최자 여부 판단
  // 현재는 더미로 첫 번째 이벤트의 주최자(user-001)를 현재 사용자로 가정
  const isHost = event.created_by === "user-001";

  // 초대 링크 URL 구성
  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ??
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");
  const inviteUrl = `${baseUrl}/join/${event.invite_code}`;

  return (
    <>
      {/* 뒤로 가기 */}
      <Link
        href="/events"
        className="text-muted-foreground hover:text-foreground mb-4 inline-flex min-h-[48px] items-center gap-1.5 text-sm transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />내 이벤트
      </Link>

      {/* 커버 이미지 (16:9 비율) */}
      <div className="bg-muted relative mb-4 aspect-video w-full overflow-hidden rounded-xl">
        {event.cover_image_url ? (
          <Image
            src={event.cover_image_url}
            alt={event.title}
            fill
            className="object-cover"
            sizes="(max-width: 512px) 100vw, 512px"
            priority
          />
        ) : (
          /* 커버 이미지 없을 때 그라데이션 플레이스홀더 */
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-950/40 dark:to-emerald-900/40">
            <Calendar className="h-16 w-16 text-emerald-400/60" />
          </div>
        )}
      </div>

      {/* 상태 뱃지 */}
      <div className="mb-3">
        <StatusBadge status={event.status} />
      </div>

      {/* 이벤트 제목 */}
      <h1 className="mb-4 text-2xl leading-snug font-bold">{event.title}</h1>

      {/* 날짜 정보 */}
      <div className="text-muted-foreground mb-2 flex items-center gap-2 text-sm">
        <Calendar className="h-4 w-4 shrink-0 text-emerald-500" />
        <span>{formatKoreanDate(event.event_date)}</span>
      </div>

      {/* 장소 정보 */}
      <div className="text-muted-foreground mb-4 flex items-center gap-2 text-sm">
        <MapPin className="h-4 w-4 shrink-0 text-emerald-500" />
        <span>{event.location}</span>
      </div>

      {/* 설명 (있을 때만) */}
      {event.description && (
        <>
          <Separator className="my-4" />
          <p className="text-foreground text-sm leading-relaxed">
            {event.description}
          </p>
        </>
      )}

      <Separator className="my-4" />

      {/* 초대 링크 공유 카드 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">초대 링크 공유</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {/* 링크 텍스트 표시 */}
          <div className="bg-muted flex items-center gap-2 rounded-lg px-3 py-2">
            <span className="text-muted-foreground flex-1 truncate text-xs">
              {inviteUrl}
            </span>
          </div>
          {/* 공유 버튼 그룹 (클라이언트 컴포넌트) */}
          <ShareButtons url={inviteUrl} title={event.title} />
        </CardContent>
      </Card>

      {/* 참여자 목록 카드 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="h-4 w-4 text-emerald-500" />
            {participants.length}명 참여 중
          </CardTitle>
        </CardHeader>
        <CardContent>
          {participants.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              아직 참여자가 없습니다.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {/* 주최자 우선 표시 */}
              {host && <ParticipantAvatar user={host.user} role={host.role} />}
              {/* 나머지 참여자 */}
              {participants
                .filter((p) => p.role !== "host")
                .map((p) => (
                  <ParticipantAvatar key={p.id} user={p.user} role={p.role} />
                ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 주최자 전용 액션 버튼 */}
      {isHost && (
        <div className="flex flex-col gap-2">
          <Button asChild variant="outline" className="w-full gap-2">
            <Link href={`/events/${event.id}/edit`}>
              <Pencil className="h-4 w-4" />
              이벤트 수정
            </Link>
          </Button>
          {/* 삭제 버튼 (클라이언트 컴포넌트 - ConfirmDialog 포함) */}
          <EventDeleteButton eventId={event.id} eventTitle={event.title} />
        </div>
      )}
    </>
  );
}

/** 이벤트 상세 로딩 스켈레톤 */
function EventDetailSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="aspect-video w-full rounded-xl" />
      <Skeleton className="h-6 w-20" />
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-32 w-full rounded-xl" />
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

/**
 * 이벤트 상세 페이지
 * params await를 Suspense 내부 컴포넌트로 격리해 cacheComponents 호환
 * TODO: Phase 4에서 Supabase 실제 데이터 쿼리로 교체
 */
export default function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-24">
      <Suspense fallback={<EventDetailSkeleton />}>
        <EventDetailContent params={params} />
      </Suspense>
    </div>
  );
}
