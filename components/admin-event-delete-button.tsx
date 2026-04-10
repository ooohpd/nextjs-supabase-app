"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface AdminEventDeleteButtonProps {
  eventId: string;
  eventTitle: string;
}

/**
 * 관리자 이벤트 삭제 버튼 컴포넌트
 * ConfirmDialog를 통해 삭제 전 사용자 확인을 요청합니다.
 */
export function AdminEventDeleteButton({
  eventId,
  eventTitle,
}: AdminEventDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    // TODO: 실제 삭제 API 연동 시 eventId 활용
    console.log("삭제 대상 이벤트 ID:", eventId);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setLoading(false);
    setOpen(false);
    // 실제 구현 시 router.refresh() 또는 revalidation 호출
  };

  return (
    <>
      <Button
        variant="ghost"
        size="sm"
        className="text-muted-foreground hover:text-destructive h-8 w-8 p-0"
        onClick={(e) => {
          // 행 클릭 이벤트 전파 방지
          e.stopPropagation();
          setOpen(true);
        }}
        aria-label={`${eventTitle} 삭제`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="이벤트 삭제"
        description={`"${eventTitle}" 이벤트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.`}
        onConfirm={handleDelete}
        loading={loading}
      />
    </>
  );
}
