"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "@/components/event-form";
import { type EventFormData } from "@/lib/validations";

/**
 * 이벤트 생성 폼 클라이언트 래퍼
 * onSubmit에서 라우터 사용을 위해 분리합니다.
 */
export function NewEventFormWrapper() {
  const router = useRouter();

  function handleSubmit(data: EventFormData) {
    // TODO: Phase 4에서 실제 Supabase 이벤트 생성 API 호출
    console.log("이벤트 생성 데이터:", data);
    // 임시로 이벤트 목록으로 이동
    router.push("/events");
  }

  return <EventForm mode="create" onSubmit={handleSubmit} />;
}
