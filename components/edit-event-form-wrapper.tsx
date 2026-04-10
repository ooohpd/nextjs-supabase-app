"use client";

import { useRouter } from "next/navigation";
import { EventForm } from "@/components/event-form";
import { type EventFormData } from "@/lib/validations";
import { type Event } from "@/types";

interface EditEventFormWrapperProps {
  event: Event;
}

/**
 * 이벤트 수정 폼 클라이언트 래퍼
 * 기존 이벤트 데이터를 defaultValues로 전달합니다.
 */
export function EditEventFormWrapper({ event }: EditEventFormWrapperProps) {
  const router = useRouter();

  // datetime-local input에 맞는 형식으로 변환 (YYYY-MM-DDTHH:mm)
  const localDateString = event.event_date
    ? new Date(event.event_date).toISOString().slice(0, 16)
    : "";

  function handleSubmit(data: EventFormData) {
    // TODO: Phase 4에서 실제 Supabase 이벤트 수정 API 호출
    console.log("이벤트 수정 데이터:", { id: event.id, ...data });
    // 임시로 이벤트 상세 페이지로 이동
    router.push(`/events/${event.id}`);
  }

  return (
    <EventForm
      mode="edit"
      defaultValues={{
        title: event.title,
        description: event.description ?? "",
        event_date: localDateString,
        location: event.location,
      }}
      onSubmit={handleSubmit}
    />
  );
}
