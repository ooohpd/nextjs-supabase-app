"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventSchema, type EventFormData } from "@/lib/validations";
import { ImageUploader } from "@/components/image-uploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface EventFormProps {
  /** 수정 모드일 때 기존 이벤트 값 */
  defaultValues?: Partial<EventFormData>;
  /** 폼 모드 */
  mode: "create" | "edit";
  /** 폼 제출 콜백 */
  onSubmit: (data: EventFormData) => void;
  /** 제출 중 로딩 상태 */
  isLoading?: boolean;
}

/**
 * 이벤트 생성/수정 공용 폼 컴포넌트
 * React Hook Form + Zod 유효성 검사를 사용합니다.
 */
export function EventForm({
  defaultValues,
  mode,
  onSubmit,
  isLoading = false,
}: EventFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: defaultValues?.title ?? "",
      description: defaultValues?.description ?? "",
      event_date: defaultValues?.event_date ?? "",
      location: defaultValues?.location ?? "",
    },
  });

  // 글자 수 카운터를 위한 현재 값 감시
  const titleValue = watch("title") ?? "";
  const descriptionValue = watch("description") ?? "";

  /** 제출 버튼 레이블 */
  const submitLabel = mode === "create" ? "이벤트 생성" : "수정 완료";

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* 커버 이미지 업로더 */}
      <div className="space-y-2">
        <Label>커버 이미지</Label>
        <ImageUploader
          onChange={(file) => {
            // TODO: Phase 4에서 실제 파일 업로드 처리 (Supabase Storage)
            console.log("커버 이미지 선택:", file?.name ?? "제거됨");
          }}
        />
      </div>

      {/* 이벤트 제목 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="title">
            이벤트 제목 <span className="text-destructive">*</span>
          </Label>
          {/* 글자 수 카운터 */}
          <span className="text-muted-foreground text-xs">
            {titleValue.length}/50
          </span>
        </div>
        <Input
          id="title"
          placeholder="이벤트 제목을 입력하세요"
          maxLength={50}
          aria-describedby={errors.title ? "title-error" : undefined}
          {...register("title")}
        />
        {errors.title && (
          <p id="title-error" className="text-destructive text-sm">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* 이벤트 설명 */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="description">설명</Label>
          {/* 글자 수 카운터 */}
          <span className="text-muted-foreground text-xs">
            {(descriptionValue ?? "").length}/500
          </span>
        </div>
        <Textarea
          id="description"
          placeholder="이벤트 설명을 입력하세요 (선택사항)"
          rows={4}
          maxLength={500}
          aria-describedby={
            errors.description ? "description-error" : undefined
          }
          {...register("description")}
        />
        {errors.description && (
          <p id="description-error" className="text-destructive text-sm">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* 날짜/시간 선택 */}
      <div className="space-y-2">
        <Label htmlFor="event_date">
          날짜 및 시간 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="event_date"
          type="datetime-local"
          aria-describedby={errors.event_date ? "event-date-error" : undefined}
          {...register("event_date")}
        />
        {errors.event_date && (
          <p id="event-date-error" className="text-destructive text-sm">
            {errors.event_date.message}
          </p>
        )}
      </div>

      {/* 장소 */}
      <div className="space-y-2">
        <Label htmlFor="location">
          장소 <span className="text-destructive">*</span>
        </Label>
        <Input
          id="location"
          placeholder="장소를 입력하세요"
          maxLength={100}
          aria-describedby={errors.location ? "location-error" : undefined}
          {...register("location")}
        />
        {errors.location && (
          <p id="location-error" className="text-destructive text-sm">
            {errors.location.message}
          </p>
        )}
      </div>

      {/* 제출 버튼 */}
      <Button
        type="submit"
        className="w-full bg-emerald-500 hover:bg-emerald-600"
        disabled={isLoading}
      >
        {isLoading ? "처리 중..." : submitLabel}
      </Button>
    </form>
  );
}
