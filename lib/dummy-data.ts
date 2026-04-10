import {
  type User,
  type Event,
  type EventParticipant,
  type EventWithParticipants,
} from "@/types";

// 샘플 사용자 10명
export const dummyUsers: User[] = [
  {
    id: "user-001",
    email: "kim.minjun@example.com",
    name: "김민준",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "user-002",
    email: "lee.jiyeon@example.com",
    name: "이지연",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-02T00:00:00Z",
    updated_at: "2025-01-02T00:00:00Z",
  },
  {
    id: "user-003",
    email: "park.seonho@example.com",
    name: "박성호",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-03T00:00:00Z",
    updated_at: "2025-01-03T00:00:00Z",
  },
  {
    id: "user-004",
    email: "choi.yuna@example.com",
    name: "최유나",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-04T00:00:00Z",
    updated_at: "2025-01-04T00:00:00Z",
  },
  {
    id: "user-005",
    email: "jung.donghyun@example.com",
    name: "정동현",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-05T00:00:00Z",
    updated_at: "2025-01-05T00:00:00Z",
  },
  {
    id: "user-006",
    email: "kang.soyeon@example.com",
    name: "강소연",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-06T00:00:00Z",
    updated_at: "2025-01-06T00:00:00Z",
  },
  {
    id: "user-007",
    email: "yoon.junho@example.com",
    name: "윤준호",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-07T00:00:00Z",
    updated_at: "2025-01-07T00:00:00Z",
  },
  {
    id: "user-008",
    email: "lim.hyeji@example.com",
    name: "임혜지",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-08T00:00:00Z",
    updated_at: "2025-01-08T00:00:00Z",
  },
  {
    id: "user-009",
    email: "oh.seungwoo@example.com",
    name: "오승우",
    avatar_url: null,
    role: "user",
    created_at: "2025-01-09T00:00:00Z",
    updated_at: "2025-01-09T00:00:00Z",
  },
  {
    id: "user-010",
    email: "han.minji@example.com",
    name: "한민지",
    avatar_url: null,
    role: "admin",
    created_at: "2025-01-10T00:00:00Z",
    updated_at: "2025-01-10T00:00:00Z",
  },
];

// 샘플 이벤트 5개 (각 상태별)
export const dummyEvents: Event[] = [
  {
    id: "event-001",
    title: "봄맞이 팀 피크닉",
    description:
      "따뜻한 봄날 함께 피크닉을 즐겨요! 도시락과 음료는 각자 지참해주세요.",
    location: "서울숲 피크닉 광장",
    event_date: "2026-05-10T11:00:00Z",
    cover_image_url: null,
    invite_code: "PICNIC2026",
    status: "upcoming",
    created_by: "user-001",
    created_at: "2026-04-01T00:00:00Z",
    updated_at: "2026-04-01T00:00:00Z",
  },
  {
    id: "event-002",
    title: "개발팀 해커톤",
    description: "24시간 동안 새로운 아이디어를 구현해보는 해커톤입니다.",
    location: "강남 위워크 5층",
    event_date: "2026-04-10T09:00:00Z",
    cover_image_url: null,
    invite_code: "HACK2026",
    status: "ongoing",
    created_by: "user-002",
    created_at: "2026-03-15T00:00:00Z",
    updated_at: "2026-03-15T00:00:00Z",
  },
  {
    id: "event-003",
    title: "신년 파티",
    description: "새해를 함께 맞이하는 파티입니다. 드레스 코드: 흰색",
    location: "홍대 루프탑 카페",
    event_date: "2026-01-01T20:00:00Z",
    cover_image_url: null,
    invite_code: "NEWYEAR26",
    status: "ended",
    created_by: "user-003",
    created_at: "2025-12-01T00:00:00Z",
    updated_at: "2026-01-02T00:00:00Z",
  },
  {
    id: "event-004",
    title: "독서 모임 4월",
    description: "이달의 책: 사피엔스 / 자유 토론 형식으로 진행됩니다.",
    location: '합정 북카페 "책과 사람"',
    event_date: "2026-04-25T19:00:00Z",
    cover_image_url: null,
    invite_code: "BOOK0425",
    status: "upcoming",
    created_by: "user-004",
    created_at: "2026-04-05T00:00:00Z",
    updated_at: "2026-04-05T00:00:00Z",
  },
  {
    id: "event-005",
    title: "요리 클래스 - 파스타",
    description: "전문 셰프와 함께하는 이탈리안 파스타 요리 클래스",
    location: "성수동 쿠킹 스튜디오",
    event_date: "2026-03-20T15:00:00Z",
    cover_image_url: null,
    invite_code: "PASTA326",
    status: "ended",
    created_by: "user-005",
    created_at: "2026-03-01T00:00:00Z",
    updated_at: "2026-03-21T00:00:00Z",
  },
];

// 샘플 참여자 데이터
export const dummyParticipants: EventParticipant[] = [
  // 봄맞이 팀 피크닉 참여자
  {
    id: "p-001",
    event_id: "event-001",
    user_id: "user-001",
    role: "host",
    joined_at: "2026-04-01T00:00:00Z",
  },
  {
    id: "p-002",
    event_id: "event-001",
    user_id: "user-002",
    role: "participant",
    joined_at: "2026-04-02T00:00:00Z",
  },
  {
    id: "p-003",
    event_id: "event-001",
    user_id: "user-003",
    role: "participant",
    joined_at: "2026-04-03T00:00:00Z",
  },
  {
    id: "p-004",
    event_id: "event-001",
    user_id: "user-004",
    role: "participant",
    joined_at: "2026-04-04T00:00:00Z",
  },
  // 해커톤 참여자
  {
    id: "p-005",
    event_id: "event-002",
    user_id: "user-002",
    role: "host",
    joined_at: "2026-03-15T00:00:00Z",
  },
  {
    id: "p-006",
    event_id: "event-002",
    user_id: "user-005",
    role: "participant",
    joined_at: "2026-03-16T00:00:00Z",
  },
  {
    id: "p-007",
    event_id: "event-002",
    user_id: "user-006",
    role: "participant",
    joined_at: "2026-03-17T00:00:00Z",
  },
  // 신년 파티 참여자
  {
    id: "p-008",
    event_id: "event-003",
    user_id: "user-003",
    role: "host",
    joined_at: "2025-12-01T00:00:00Z",
  },
  {
    id: "p-009",
    event_id: "event-003",
    user_id: "user-007",
    role: "participant",
    joined_at: "2025-12-05T00:00:00Z",
  },
  {
    id: "p-010",
    event_id: "event-003",
    user_id: "user-008",
    role: "participant",
    joined_at: "2025-12-06T00:00:00Z",
  },
  // 독서 모임 참여자
  {
    id: "p-011",
    event_id: "event-004",
    user_id: "user-004",
    role: "host",
    joined_at: "2026-04-05T00:00:00Z",
  },
  {
    id: "p-012",
    event_id: "event-004",
    user_id: "user-009",
    role: "participant",
    joined_at: "2026-04-06T00:00:00Z",
  },
  // 요리 클래스 참여자
  {
    id: "p-013",
    event_id: "event-005",
    user_id: "user-005",
    role: "host",
    joined_at: "2026-03-01T00:00:00Z",
  },
  {
    id: "p-014",
    event_id: "event-005",
    user_id: "user-010",
    role: "participant",
    joined_at: "2026-03-02T00:00:00Z",
  },
];

/**
 * 특정 이벤트의 참여자 수를 반환합니다.
 */
export function getParticipantCount(eventId: string): number {
  return dummyParticipants.filter((p) => p.event_id === eventId).length;
}

/**
 * 참여자 정보가 포함된 이벤트 목록을 반환합니다.
 */
export function getDummyEventsWithParticipants(): EventWithParticipants[] {
  return dummyEvents.map((event) => {
    const creator = dummyUsers.find((u) => u.id === event.created_by)!;
    const participants = dummyParticipants
      .filter((p) => p.event_id === event.id)
      .map((p) => ({
        ...p,
        user: dummyUsers.find((u) => u.id === p.user_id)!,
      }));

    return { ...event, creator, participants };
  });
}
