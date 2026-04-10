"use client";

import { createClient } from "@/lib/supabase/client";

// 허용된 파일 타입
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
// 최대 파일 크기: 5MB
const MAX_FILE_SIZE = 5 * 1024 * 1024;
// 스토리지 버킷 이름
const BUCKET_NAME = "event-covers";

/**
 * 파일 유효성 검사
 */
function validateFile(file: File): void {
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("jpg, png, webp 형식의 이미지만 업로드 가능합니다.");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("파일 크기는 5MB 이하여야 합니다.");
  }
}

/**
 * 이벤트 커버 이미지 업로드
 * @param file 업로드할 파일
 * @param eventId 이벤트 ID (파일 경로 구분용)
 * @returns 업로드된 이미지의 공개 URL
 */
export async function uploadEventCover(
  file: File,
  eventId: string
): Promise<string> {
  // 파일 유효성 검사
  validateFile(file);

  const supabase = createClient();

  // 파일 확장자 추출
  const ext = file.name.split(".").pop();
  // 고유한 파일 경로 생성
  const filePath = `${eventId}/${Date.now()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
    });

  if (uploadError) {
    throw new Error(`이미지 업로드 실패: ${uploadError.message}`);
  }

  // 공개 URL 반환
  const {
    data: { publicUrl },
  } = supabase.storage.from(BUCKET_NAME).getPublicUrl(filePath);

  return publicUrl;
}

/**
 * 이벤트 커버 이미지 삭제
 * @param url 삭제할 이미지의 공개 URL
 */
export async function deleteEventCover(url: string): Promise<void> {
  const supabase = createClient();

  // URL에서 파일 경로 추출
  // 예: https://xxx.supabase.co/storage/v1/object/public/event-covers/eventId/timestamp.jpg
  const urlObj = new URL(url);
  const pathSegments = urlObj.pathname.split("/");
  // 'event-covers' 이후의 경로 추출
  const bucketIndex = pathSegments.findIndex(
    (segment) => segment === BUCKET_NAME
  );
  if (bucketIndex === -1) {
    throw new Error("유효하지 않은 이미지 URL입니다.");
  }
  const filePath = pathSegments.slice(bucketIndex + 1).join("/");

  const { error } = await supabase.storage.from(BUCKET_NAME).remove([filePath]);

  if (error) {
    throw new Error(`이미지 삭제 실패: ${error.message}`);
  }
}
