"use server";

import { revalidatePath } from "next/cache";
import { nanoid } from "nanoid";
import { createClient } from "@/lib/supabase/server";
import { eventSchema, type EventFormData } from "@/lib/validations";
import {
  type Event,
  type EventStatus,
  type EventWithParticipants,
  type ApiResponse,
} from "@/types";

/**
 * 이벤트 날짜 기준으로 상태를 동적 계산합니다.
 * - upcoming: 내일 이후
 * - ongoing: 오늘
 * - ended: 어제 이전
 */
export function calculateEventStatus(eventDate: string): EventStatus {
  const now = new Date();
  const event = new Date(eventDate);

  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const eventDateOnly = new Date(
    event.getFullYear(),
    event.getMonth(),
    event.getDate()
  );

  if (eventDateOnly > nowDate) return "upcoming";
  if (eventDateOnly.getTime() === nowDate.getTime()) return "ongoing";
  return "ended";
}

/**
 * 이벤트 생성
 * - invite_code를 nanoid(8)로 자동 생성
 * - events 테이블 INSERT 후 event_participants에 host로 등록
 */
export async function createEvent(
  formData: EventFormData,
  coverImageUrl?: string
): Promise<ApiResponse<Event>> {
  try {
    // 유효성 검사
    const parsed = eventSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "유효하지 않은 입력입니다.",
      };
    }

    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();

    if (!claimsData?.claims) {
      return { data: null, error: "로그인이 필요합니다." };
    }

    const userId = claimsData.claims.sub;
    const inviteCode = nanoid(8);

    // 이벤트 INSERT
    const { data: event, error: eventError } = await supabase
      .from("events")
      .insert({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        event_date: parsed.data.event_date,
        location: parsed.data.location,
        cover_image_url: coverImageUrl ?? null,
        invite_code: inviteCode,
        status: calculateEventStatus(parsed.data.event_date),
        created_by: userId,
      })
      .select()
      .single();

    if (eventError || !event) {
      return { data: null, error: "이벤트 생성에 실패했습니다." };
    }

    // 주최자를 event_participants에 host로 등록
    const { error: participantError } = await supabase
      .from("event_participants")
      .insert({
        event_id: event.id,
        user_id: userId,
        role: "host",
      });

    if (participantError) {
      // 참여자 등록 실패 시 이벤트도 롤백
      await supabase.from("events").delete().eq("id", event.id);
      return { data: null, error: "이벤트 생성에 실패했습니다." };
    }

    revalidatePath("/events");
    return { data: event as Event, error: null };
  } catch {
    return { data: null, error: "이벤트 생성에 실패했습니다." };
  }
}

/**
 * 이벤트 수정
 * - 주최자 권한 확인 후 events 테이블 UPDATE
 */
export async function updateEvent(
  id: string,
  formData: EventFormData,
  coverImageUrl?: string
): Promise<ApiResponse<Event>> {
  try {
    // 유효성 검사
    const parsed = eventSchema.safeParse(formData);
    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "유효하지 않은 입력입니다.",
      };
    }

    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();

    if (!claimsData?.claims) {
      return { data: null, error: "로그인이 필요합니다." };
    }

    const userId = claimsData.claims.sub;

    // 주최자 권한 확인
    const { data: existing } = await supabase
      .from("events")
      .select("created_by, cover_image_url")
      .eq("id", id)
      .single();

    if (!existing) {
      return { data: null, error: "이벤트를 찾을 수 없습니다." };
    }
    if (existing.created_by !== userId) {
      return { data: null, error: "수정 권한이 없습니다." };
    }

    // 업데이트할 cover_image_url 결정
    // coverImageUrl이 명시적으로 전달된 경우에만 변경, 없으면 기존 값 유지
    const newCoverImageUrl =
      coverImageUrl !== undefined ? coverImageUrl : existing.cover_image_url;

    const { data, error } = await supabase
      .from("events")
      .update({
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        event_date: parsed.data.event_date,
        location: parsed.data.location,
        cover_image_url: newCoverImageUrl,
        status: calculateEventStatus(parsed.data.event_date),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return { data: null, error: "이벤트 수정에 실패했습니다." };
    }

    revalidatePath("/events");
    revalidatePath(`/events/${id}`);
    return { data: data as Event, error: null };
  } catch {
    return { data: null, error: "이벤트 수정에 실패했습니다." };
  }
}

/**
 * 이벤트 삭제
 * - 주최자 권한 확인
 * - event_participants는 CASCADE DELETE로 자동 처리
 */
export async function deleteEvent(id: string): Promise<ApiResponse<null>> {
  try {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();

    if (!claimsData?.claims) {
      return { data: null, error: "로그인이 필요합니다." };
    }

    const userId = claimsData.claims.sub;

    // 주최자 권한 확인 및 커버 이미지 URL 조회
    const { data: existing } = await supabase
      .from("events")
      .select("created_by, cover_image_url")
      .eq("id", id)
      .single();

    if (!existing) {
      return { data: null, error: "이벤트를 찾을 수 없습니다." };
    }
    if (existing.created_by !== userId) {
      return { data: null, error: "삭제 권한이 없습니다." };
    }

    // 이벤트 삭제 (RLS + CASCADE로 participants 자동 삭제)
    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) {
      return { data: null, error: "이벤트 삭제에 실패했습니다." };
    }

    // Storage 이미지 삭제 (있을 경우, 클라이언트 측에서 처리하거나 별도 처리)
    // cover_image_url이 있으면 storage.ts의 deleteEventCover 활용은
    // 이 server action 내에서는 client SDK 사용 불가이므로 생략
    // (Storage 이미지는 별도 정리 또는 버킷 lifecycle policy로 관리)

    revalidatePath("/events");
    return { data: null, error: null };
  } catch {
    return { data: null, error: "이벤트 삭제에 실패했습니다." };
  }
}

/**
 * 내 이벤트 목록 조회
 * - 주최한 이벤트 + 참여한 이벤트 모두 포함
 * - status 파라미터로 필터링 가능
 */
export async function getMyEvents(
  status?: EventStatus
): Promise<ApiResponse<EventWithParticipants[]>> {
  try {
    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();

    if (!claimsData?.claims) {
      return { data: null, error: "로그인이 필요합니다." };
    }

    const userId = claimsData.claims.sub;

    // 내가 참여한 event_id 목록 조회
    const { data: participatedEvents, error: participantError } = await supabase
      .from("event_participants")
      .select("event_id")
      .eq("user_id", userId);

    if (participantError) {
      return { data: null, error: "이벤트 목록 조회에 실패했습니다." };
    }

    const eventIds = participatedEvents?.map((p) => p.event_id) ?? [];

    if (eventIds.length === 0) {
      return { data: [], error: null };
    }

    // 이벤트 상세 조회 (participants + creator 포함)
    const { data: events, error: eventsError } = await supabase
      .from("events")
      .select(
        `
        *,
        creator:users!events_created_by_fkey(*),
        participants:event_participants(
          *,
          user:users(*)
        )
      `
      )
      .in("id", eventIds)
      .order("event_date", { ascending: false });

    if (eventsError) {
      return { data: null, error: "이벤트 목록 조회에 실패했습니다." };
    }

    // 동적 상태 계산 및 타입 변환
    const eventsWithStatus = (events ?? []).map((event) => ({
      ...event,
      status: calculateEventStatus(event.event_date),
    })) as EventWithParticipants[];

    // 상태 필터링
    if (status) {
      return {
        data: eventsWithStatus.filter((e) => e.status === status),
        error: null,
      };
    }

    return { data: eventsWithStatus, error: null };
  } catch {
    return { data: null, error: "이벤트 목록 조회에 실패했습니다." };
  }
}

/**
 * 이벤트 상세 조회 (참여자 목록 포함)
 * - events 조회 + event_participants JOIN users
 */
export async function getEventById(
  id: string
): Promise<ApiResponse<EventWithParticipants>> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("events")
      .select(
        `
        *,
        creator:users!events_created_by_fkey(*),
        participants:event_participants(
          *,
          user:users(*)
        )
      `
      )
      .eq("id", id)
      .single();

    if (error || !data) {
      return { data: null, error: "이벤트를 찾을 수 없습니다." };
    }

    const eventWithStatus = {
      ...data,
      status: calculateEventStatus(data.event_date),
    } as EventWithParticipants;

    return { data: eventWithStatus, error: null };
  } catch {
    return { data: null, error: "이벤트 조회에 실패했습니다." };
  }
}
