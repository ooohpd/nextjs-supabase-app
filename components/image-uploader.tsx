"use client";

import { useRef, useState, type DragEvent, type ChangeEvent } from "react";
import Image from "next/image";
import { Upload, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ImageUploaderProps {
  /** 현재 이미지 URL (기존 이미지) */
  value?: string;
  /** 파일 선택 시 호출되는 콜백 */
  onChange: (file: File | null) => void;
}

// 허용된 파일 타입
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
// 최대 파일 크기: 5MB
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_SIZE_LABEL = "5MB";

/**
 * 이미지 업로더 컴포넌트
 * 드래그앤드롭 또는 클릭으로 이미지를 선택할 수 있습니다.
 * 16:9 비율 미리보기, 파일 크기/타입 검증(5MB, jpg/png/webp) 포함.
 */
export function ImageUploader({ value, onChange }: ImageUploaderProps) {
  // 미리보기 URL (새로 선택한 파일의 로컬 URL 또는 기존 URL)
  const [preview, setPreview] = useState<string | null>(value ?? null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /** 파일 유효성 검사 */
  function validateFile(file: File): string | null {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return "jpg, png, webp 형식만 업로드 가능합니다.";
    }
    if (file.size > MAX_SIZE_BYTES) {
      return `파일 크기는 ${MAX_SIZE_LABEL} 이하여야 합니다.`;
    }
    return null;
  }

  /** 파일 처리 */
  function handleFile(file: File) {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    // 로컬 미리보기 URL 생성
    const localUrl = URL.createObjectURL(file);
    setPreview(localUrl);
    onChange(file);
  }

  /** 파일 input 변경 핸들러 */
  function handleInputChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  }

  /** 드래그 이벤트 핸들러 */
  function handleDragOver(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(true);
  }

  function handleDragLeave(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  /** 이미지 제거 */
  function handleRemove() {
    setPreview(null);
    setError(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      {/* 16:9 업로드 영역 */}
      <div
        className={cn(
          "relative aspect-video w-full overflow-hidden rounded-lg border-2 border-dashed transition-colors",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 hover:border-muted-foreground/50",
          preview && "border-border border-solid"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={() => !preview && inputRef.current?.click()}
        role={!preview ? "button" : undefined}
        tabIndex={!preview ? 0 : undefined}
        onKeyDown={(e) => {
          if (!preview && (e.key === "Enter" || e.key === " ")) {
            inputRef.current?.click();
          }
        }}
      >
        {preview ? (
          /* 이미지 미리보기 */
          <>
            <Image
              src={preview}
              alt="커버 이미지 미리보기"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 50vw"
            />
            {/* 이미지 제거 버튼 */}
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="absolute top-2 right-2 h-7 w-7"
              onClick={(e) => {
                e.stopPropagation();
                handleRemove();
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          /* 업로드 안내 영역 */
          <div className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center">
            <Upload className="text-muted-foreground h-8 w-8" />
            <div>
              <p className="text-sm font-medium">
                클릭하거나 드래그하여 업로드
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                JPG, PNG, WebP / 최대 {MAX_SIZE_LABEL}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 파일 변경 버튼 (이미지가 있을 때) */}
      {preview && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => inputRef.current?.click()}
        >
          이미지 변경
        </Button>
      )}

      {/* 에러 메시지 */}
      {error && <p className="text-destructive text-sm">{error}</p>}

      {/* 숨겨진 파일 input */}
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_TYPES.join(",")}
        onChange={handleInputChange}
        className="hidden"
        aria-hidden="true"
      />
    </div>
  );
}
