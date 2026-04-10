"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/confirm-dialog";

interface AdminUserDeleteButtonProps {
  userId: string;
  userName: string;
  /** 현재 로그인한 사용자 ID (본인은 삭제 불가) */
  currentUserId?: string;
}

/**
 * 관리자 사용자 삭제 버튼 컴포넌트
 * 본인 계정은 삭제 불가하며, ConfirmDialog로 확인을 요청합니다.
 */
export function AdminUserDeleteButton({
  userId,
  userName,
  currentUserId,
}: AdminUserDeleteButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // 본인 계정은 삭제 불가
  const isSelf = currentUserId === userId;

  const handleDelete = async () => {
    setLoading(true);
    // TODO: 실제 삭제 API 연동 시 구현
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
          e.stopPropagation();
          setOpen(true);
        }}
        disabled={isSelf}
        aria-label={
          isSelf ? "본인 계정은 삭제할 수 없습니다" : `${userName} 삭제`
        }
        title={isSelf ? "본인 계정은 삭제할 수 없습니다" : undefined}
      >
        <Trash2 className="h-4 w-4" />
      </Button>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="사용자 삭제"
        description={`"${userName}" 사용자를 삭제하시겠습니까? 이 작업은 되돌릴 수 없으며, 해당 사용자의 모든 데이터가 삭제됩니다.`}
        onConfirm={handleDelete}
        loading={loading}
      />
    </>
  );
}
