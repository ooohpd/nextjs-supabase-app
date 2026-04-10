import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, MapPin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ParticipantAvatar } from "@/components/participant-avatar";
import { GoogleLoginButton } from "@/components/google-login-button";
import { JoinButton } from "@/components/join-button";
import { createClient } from "@/lib/supabase/server";
import { dummyEvents, dummyParticipants, dummyUsers } from "@/lib/dummy-data";

interface JoinPageProps {
  params: Promise<{ invite_code: string }>;
}

/**
 * 날짜를 한국어 형식으로 포맷합니다.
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
 * 인증 상태 확인 및 참여 액션 UI
 * cookies()를 사용하므로 Suspense 내부 async 컴포넌트로 분리
 */
async function JoinAction({
  eventId,
  eventStatus,
  inviteCode,
}: {
  eventId: string;
  eventStatus: string;
  inviteCode: string;
}) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const isLoggedIn = !!data?.claims;

  // TODO: Phase 4에서 실제 로그인 사용자 ID로 이미 참여했는지 확인
  const isAlreadyJoined = false;

  return (
    <>
      {/* 종료된 이벤트 */}
      {eventStatus === "ended" && (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-8 text-center">
            <p className="text-muted-foreground font-semibold">
              이미 종료된 이벤트입니다
            </p>
            <p className="text-muted-foreground text-sm">
              이 이벤트는 종료되어 더 이상 참여할 수 없습니다.
            </p>
          </CardContent>
        </Card>
      )}

      {/* 활성 이벤트 - 미로그인 사용자 */}
      {eventStatus !== "ended" && !isLoggedIn && (
        <Card>
          <CardContent className="flex flex-col gap-4 py-6">
            <div className="text-center">
              <p className="font-semibold">이벤트에 참여하려면</p>
              <p className="text-muted-foreground mt-1 text-sm">
                Google 계정으로 로그인하세요
              </p>
            </div>
            <GoogleLoginButton label="Google로 참여하기" />
            <p className="text-muted-foreground text-center text-xs">
              로그인 후 자동으로 이 초대 페이지로 돌아옵니다
            </p>
          </CardContent>
        </Card>
      )}

      {/* 활성 이벤트 - 이미 참여한 사용자 */}
      {eventStatus !== "ended" && isLoggedIn && isAlreadyJoined && (
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-8 text-center">
            <p className="font-semibold">이미 참여한 이벤트입니다</p>
            <Button asChild className="bg-emerald-500 hover:bg-emerald-600">
              <Link href={`/events/${eventId}`}>이벤트 상세 보기</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 활성 이벤트 - 참여 가능한 로그인 사용자 */}
      {eventStatus !== "ended" && isLoggedIn && !isAlreadyJoined && (
        <Card>
          <CardContent className="flex flex-col gap-4 py-6">
            <div className="text-center">
              <p className="font-semibold">이벤트에 참여하시겠어요?</p>
              <p className="text-muted-foreground mt-1 text-sm">
                버튼을 누르면 참여자 목록에 추가됩니다
              </p>
            </div>
            <JoinButton eventId={eventId} inviteCode={inviteCode} />
          </CardContent>
        </Card>
      )}
    </>
  );
}

/**
 * 이벤트 정보 + 참여 UI (params를 await하는 async 컴포넌트)
 * Suspense 내부로 분리해 cacheComponents 호환
 */
async function JoinContent({
  params,
}: {
  params: Promise<{ invite_code: string }>;
}) {
  const { invite_code } = await params;

  // 더미 데이터에서 invite_code로 이벤트 찾기
  // TODO: Phase 4에서 Supabase 쿼리로 교체
  const event = dummyEvents.find((e) => e.invite_code === invite_code);

  // 유효하지 않은 초대 코드는 404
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

  return (
    <>
      {/* 커버 이미지 */}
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
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-emerald-100 to-emerald-200 dark:from-emerald-950/40 dark:to-emerald-900/40">
            <Calendar className="h-14 w-14 text-emerald-400/60" />
          </div>
        )}
      </div>

      {/* 이벤트 제목 */}
      <h1 className="mb-3 text-xl font-bold">{event.title}</h1>

      {/* 날짜 */}
      <div className="text-muted-foreground mb-2 flex items-center gap-2 text-sm">
        <Calendar className="h-4 w-4 shrink-0 text-emerald-500" />
        <span>{formatKoreanDate(event.event_date)}</span>
      </div>

      {/* 장소 */}
      <div className="text-muted-foreground mb-4 flex items-center gap-2 text-sm">
        <MapPin className="h-4 w-4 shrink-0 text-emerald-500" />
        <span>{event.location}</span>
      </div>

      {/* 주최자 정보 */}
      {host && (
        <>
          <Separator className="my-4" />
          <div className="mb-4">
            <p className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
              주최자
            </p>
            <ParticipantAvatar user={host.user} role={host.role} />
          </div>
        </>
      )}

      <Separator className="my-4" />

      {/* 인증 상태별 액션 UI (Suspense로 cookies() 격리) */}
      <Suspense fallback={<Skeleton className="h-24 w-full rounded-xl" />}>
        <JoinAction
          eventId={event.id}
          eventStatus={event.status}
          inviteCode={invite_code}
        />
      </Suspense>

      {/* 참여자 수 표시 */}
      {participants.length > 0 && (
        <p className="text-muted-foreground mt-4 text-center text-sm">
          현재 {participants.length}명이 참여했습니다
        </p>
      )}
    </>
  );
}

/**
 * 초대 링크 참여 페이지
 * 공개 경로 - 로그인 없이 접근 가능
 * params와 cookies()를 각각 Suspense로 격리해 cacheComponents 호환성 확보
 */
export default function JoinPage({ params }: JoinPageProps) {
  return (
    <div className="bg-background flex min-h-screen flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* 서비스 로고 */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500">
            <span className="text-base font-black text-white">G</span>
          </div>
        </div>

        {/* 이벤트 콘텐츠 (params await 필요하므로 Suspense로 격리) */}
        <Suspense
          fallback={
            <div className="space-y-4">
              <Skeleton className="aspect-video w-full rounded-xl" />
              <Skeleton className="h-7 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-2/3" />
            </div>
          }
        >
          <JoinContent params={params} />
        </Suspense>
      </div>
    </div>
  );
}
