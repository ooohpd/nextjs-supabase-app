"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

interface JoinButtonProps {
  eventId: string;
  inviteCode: string;
}

/**
 * 이벤트 참여하기 버튼 클라이언트 컴포넌트
 * TODO: Phase 4에서 실제 Server Action 또는 API 호출로 교체
 */
export function JoinButton({ eventId, inviteCode }: JoinButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  async function handleJoin() {
    setIsLoading(true);
    // TODO: Phase 4에서 실제 참여 처리 (Supabase event_participants insert)
    console.log("이벤트 참여:", { eventId, inviteCode });
    // 임시 딜레이 후 이벤트 상세 페이지로 이동
    await new Promise((resolve) => setTimeout(resolve, 500));
    router.push(`/events/${eventId}`);
  }

  return (
    <Button
      className="w-full bg-emerald-500 hover:bg-emerald-600"
      onClick={handleJoin}
      disabled={isLoading}
    >
      {isLoading ? "참여 중..." : "참여하기"}
    </Button>
  );
}
