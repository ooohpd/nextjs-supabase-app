"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil, Check, X } from "lucide-react";
import { profileSchema, type ProfileFormData } from "@/lib/validations";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProfileEditorProps {
  /** 초기 이름 값 */
  initialName: string;
}

/**
 * 프로필 이름 인라인 편집 컴포넌트
 * 연필 아이콘 클릭 시 Input으로 전환, 저장/취소 버튼 표시
 * TODO: Phase 4에서 실제 프로필 업데이트 API 연결
 */
export function ProfileEditor({ initialName }: ProfileEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [savedName, setSavedName] = useState(initialName);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: savedName },
  });

  /** 저장 핸들러 */
  async function onSubmit(data: ProfileFormData) {
    // TODO: Phase 4에서 실제 Supabase 프로필 업데이트 API 호출
    console.log("프로필 업데이트:", data);
    // 임시 딜레이 시뮬레이션
    await new Promise((resolve) => setTimeout(resolve, 300));
    setSavedName(data.name);
    setIsEditing(false);
  }

  /** 취소 핸들러 */
  function handleCancel() {
    reset({ name: savedName });
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
        <div className="flex items-center gap-2">
          <Input
            {...register("name")}
            autoFocus
            maxLength={50}
            className="text-lg font-semibold"
            aria-label="이름 입력"
            aria-describedby={errors.name ? "name-error" : undefined}
          />
          {/* 저장 버튼 */}
          <Button
            type="submit"
            size="icon"
            variant="ghost"
            className="h-9 w-9 shrink-0 text-emerald-600 hover:text-emerald-700"
            disabled={isSubmitting}
            aria-label="저장"
          >
            <Check className="h-4 w-4" />
          </Button>
          {/* 취소 버튼 */}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            className="text-muted-foreground h-9 w-9 shrink-0"
            onClick={handleCancel}
            disabled={isSubmitting}
            aria-label="취소"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        {errors.name && (
          <p id="name-error" className="text-destructive text-sm">
            {errors.name.message}
          </p>
        )}
      </form>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-lg font-semibold">{savedName}</span>
      {/* 편집 시작 버튼 */}
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="text-muted-foreground hover:text-foreground h-8 w-8 shrink-0"
        onClick={() => setIsEditing(true)}
        aria-label="이름 수정"
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
