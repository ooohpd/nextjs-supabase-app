import Image from "next/image";
import Link from "next/link";
import { MapPin, Users, Calendar } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { type Event } from "@/types";

interface EventCardProps {
  event: Event;
  participantCount: number;
}

/**
 * 날짜를 한국 형식으로 포맷
 * 예: 2025년 1월 15일 (수) 오후 3:00
 */
function formatKoreanDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * 이벤트 카드 컴포넌트
 * 커버 이미지(16:9), 상태 뱃지, 제목, 날짜, 장소, 참여자 수를 표시합니다.
 * 클릭 시 이벤트 상세 페이지로 이동합니다.
 */
export function EventCard({ event, participantCount }: EventCardProps) {
  return (
    <Link href={`/events/${event.id}`} className="block">
      <Card className="overflow-hidden transition-shadow hover:shadow-md">
        {/* 커버 이미지 영역 (16:9 비율) */}
        <div className="bg-muted relative aspect-video w-full">
          {event.cover_image_url ? (
            <Image
              src={event.cover_image_url}
              alt={event.title}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            /* 커버 이미지 없을 때 플레이스홀더 */
            <div className="flex h-full items-center justify-center">
              <Calendar className="text-muted-foreground/30 h-12 w-12" />
            </div>
          )}
          {/* 상태 뱃지 - 이미지 위 좌상단 */}
          <div className="absolute top-3 left-3">
            <StatusBadge status={event.status} />
          </div>
        </div>

        <CardContent className="p-4">
          {/* 이벤트 제목 */}
          <h3 className="mb-2 line-clamp-1 text-base font-semibold">
            {event.title}
          </h3>

          {/* 날짜 */}
          <div className="text-muted-foreground flex items-center gap-1.5 text-sm">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">
              {formatKoreanDate(event.event_date)}
            </span>
          </div>

          {/* 장소 */}
          <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>

          {/* 참여자 수 */}
          <div className="text-muted-foreground mt-1 flex items-center gap-1.5 text-sm">
            <Users className="h-3.5 w-3.5 shrink-0" />
            <span>{participantCount}명 참여</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
