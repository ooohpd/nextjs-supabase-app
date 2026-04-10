import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { NewEventFormWrapper } from "@/components/new-event-form-wrapper";

/**
 * 이벤트 생성 페이지
 * 폼 제출 시 임시로 콘솔에 출력 (Phase 4에서 실제 API 연결 예정)
 */
export default function NewEventPage() {
  return (
    <div className="mx-auto max-w-lg px-4 pt-6 pb-24">
      {/* 뒤로 가기 버튼 */}
      <Link
        href="/events"
        className="text-muted-foreground hover:text-foreground mb-4 inline-flex min-h-[48px] items-center gap-1.5 text-sm transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        돌아가기
      </Link>

      <PageHeader
        title="새 이벤트 만들기"
        description="이벤트 정보를 입력하고 초대 링크를 생성하세요"
      />

      <div className="mt-6">
        {/* 클라이언트 컴포넌트로 분리 (useRouter 필요) */}
        <NewEventFormWrapper />
      </div>
    </div>
  );
}
