"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { profileSchema } from "@/lib/validations";
import { type User, type ApiResponse } from "@/types";

/**
 * 현재 로그인 사용자의 프로필 조회
 * users 테이블에서 직접 조회합니다.
 */
export async function getCurrentUser(): Promise<User | null> {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData?.claims) {
    return null;
  }

  const userId = claimsData.claims.sub;

  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) {
    return null;
  }

  return data as User;
}

/**
 * 사용자 이름 수정
 * profileSchema로 유효성 검사 후 users 테이블을 업데이트합니다.
 */
export async function updateUserName(name: string): Promise<ApiResponse<User>> {
  try {
    // 유효성 검사
    const parsed = profileSchema.safeParse({ name });
    if (!parsed.success) {
      return {
        data: null,
        error: parsed.error.issues[0]?.message ?? "유효하지 않은 이름입니다.",
      };
    }

    const supabase = await createClient();
    const { data: claimsData } = await supabase.auth.getClaims();

    if (!claimsData?.claims) {
      return { data: null, error: "로그인이 필요합니다." };
    }

    const userId = claimsData.claims.sub;

    const { data, error } = await supabase
      .from("users")
      .update({ name: parsed.data.name, updated_at: new Date().toISOString() })
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      return { data: null, error: "프로필 업데이트에 실패했습니다." };
    }

    revalidatePath("/profile");
    return { data: data as User, error: null };
  } catch {
    return { data: null, error: "프로필 업데이트에 실패했습니다." };
  }
}
