import { z } from "zod";

/** 이벤트 생성/수정 폼 스키마 */
export const eventSchema = z.object({
  title: z
    .string()
    .min(1, "제목을 입력해주세요")
    .max(50, "제목은 최대 50자입니다"),
  description: z.string().max(500, "설명은 최대 500자입니다").optional(),
  event_date: z.string().min(1, "날짜를 선택해주세요"),
  location: z
    .string()
    .min(1, "장소를 입력해주세요")
    .max(100, "장소는 최대 100자입니다"),
});

export type EventFormData = z.infer<typeof eventSchema>;

/** 프로필 수정 폼 스키마 */
export const profileSchema = z.object({
  name: z
    .string()
    .min(1, "이름을 입력해주세요")
    .max(50, "이름은 최대 50자입니다"),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
