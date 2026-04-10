// Gather 플랫폼 공통 타입 정의

/** 사용자 역할 */
export type UserRole = "user" | "admin";

/** 이벤트 상태 */
export type EventStatus = "upcoming" | "ongoing" | "ended";

/** 참여자 역할 */
export type ParticipantRole = "host" | "participant";

/** 사용자 */
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

/** 이벤트 */
export interface Event {
  id: string;
  title: string;
  description: string | null;
  location: string;
  event_date: string;
  cover_image_url: string | null;
  invite_code: string;
  status: EventStatus;
  created_by: string;
  created_at: string;
  updated_at: string;
}

/** 이벤트 참여자 */
export interface EventParticipant {
  id: string;
  event_id: string;
  user_id: string;
  role: ParticipantRole;
  joined_at: string;
}

/** 참여자 정보 포함된 이벤트 */
export interface EventWithParticipants extends Event {
  participants: (EventParticipant & { user: User })[];
  creator: User;
}

/** API 공통 응답 */
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
}

/** 페이지네이션 응답 */
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
