"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface EventDeleteButtonProps {
  eventId: string;
  eventTitle: string;
}

/**
 * 이벤트 삭제 버튼 + 확인 다이얼로그 클라이언트 컴포넌트
 * TODO: Phase 4에서 실제 Supabase 삭제 API 연결
 */
export function EventDeleteButton({
  eventId,
  eventTitle,
}: EventDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleDelete() {
    setIsLoading(true);
    // TODO: Phase 4에서 실제 이벤트 삭제 API 호출
    console.log("이벤트 삭제:", eventId);
    // 임시 딜레이 시뮬레이션
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsLoading(false);
    setOpen(false);
    router.push("/events");
  }

  return (
    <>
      <Button
        variant="destructive"
        className="w-full gap-2"
        onClick={() => setOpen(true)}
      >
        <Trash2 className="h-4 w-4" />
        이벤트 삭제
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="이벤트를 삭제하시겠어요?"
        description={`"${eventTitle}" 이벤트가 영구적으로 삭제됩니다. 이 작업은 되돌릴 수 없습니다.`}
        onConfirm={handleDelete}
        loading={isLoading}
      />
    </>
  );
}
