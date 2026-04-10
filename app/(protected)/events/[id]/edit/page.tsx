import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/page-header";
import { EditEventFormWrapper } from "@/components/edit-event-form-wrapper";
import { dummyEvents } from "@/lib/dummy-data";

/**
 * 이벤트 수정 콘텐츠 (params await 필요하므로 Suspense 내부 async 컴포넌트로 분리)
 */
async function EditEventContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  // 더미 데이터에서 이벤트 찾기
  const event = dummyEvents.find((e) => e.id === id);

  // 존재하지 않는 이벤트는 404
  if (!event) {
    notFound();
  }

  return (
    <>
      {/* 뒤로 가기 버튼 */}
      <Link
        href={`/events/${id}`}
        className="text-muted-foreground hover:text-foreground mb-4 inline-flex min-h-[48px] items-center gap-1.5 text-sm transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        이벤트 상세로
      </Link>

      <PageHeader title="이벤트 수정" description="이벤트 정보를 수정하세요" />

      <div className="mt-6">
        {/* 기존 이벤트 데이터를 클라이언트 컴포넌트에 전달 */}
        <EditEventFormWrapper event={event} />
      </div>
    </>
  );
}

/** 이벤트 수정 로딩 스켈레톤 */
function EditEventSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="aspect-video w-full rounded-lg" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

/**
 * 이벤트 수정 페이지
 * params await를 Suspense 내부 컴포넌트로 격리해 cacheComponents 호환
 * TODO: Phase 4에서 실제 Supabase 쿼리로 교체
 */
export default function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-24">
      <Suspense fallback={<EditEventSkeleton />}>
        <EditEventContent params={params} />
      </Suspense>
    </div>
  );
}
