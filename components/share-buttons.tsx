"use client";

import { useState } from "react";
import { Copy, Check, MessageCircle, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ShareButtonsProps {
  /** 공유할 전체 URL */
  url: string;
  /** 공유 메시지 (이벤트 제목 포함) */
  title: string;
}

/**
 * 이벤트 초대 링크 공유 버튼 그룹 컴포넌트
 * - 링크 복사: Clipboard API
 * - 카카오톡 공유: 웹 공유 API (미지원 시 링크 복사 폴백)
 * - 문자 공유: sms: URI 스킴
 */
export function ShareButtons({ url, title }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  /** 링크 복사 핸들러 */
  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      // 2초 후 복사 상태 초기화
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API 미지원 폴백: 선택 방식
      const textarea = document.createElement("textarea");
      textarea.value = url;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  /** 카카오톡 공유 핸들러 */
  async function handleKakaoShare() {
    // Web Share API 지원 시 사용 (모바일 환경에서 카카오톡 선택 가능)
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `${title}\n이벤트에 참여해주세요!`,
          url,
        });
        return;
      } catch {
        // 공유 취소 시 무시
      }
    }
    // 미지원 환경: 링크 복사로 폴백
    await handleCopyLink();
  }

  /** 문자 공유 핸들러 */
  function handleSmsShare() {
    const message = `${title}\n이벤트에 참여해주세요!\n${url}`;
    window.open(`sms:?body=${encodeURIComponent(message)}`);
  }

  return (
    <div className="flex flex-col gap-2">
      {/* 링크 복사 버튼 */}
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={handleCopyLink}
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-500" />
            <span className="text-emerald-600 dark:text-emerald-400">
              복사 완료!
            </span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            링크 복사
          </>
        )}
      </Button>

      {/* 카카오톡 공유 버튼 */}
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={handleKakaoShare}
      >
        <MessageCircle className="h-4 w-4 text-yellow-500" />
        카카오톡으로 공유
      </Button>

      {/* 문자 공유 버튼 */}
      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={handleSmsShare}
      >
        <MessageSquare className="h-4 w-4 text-blue-500" />
        문자로 공유
      </Button>
    </div>
  );
}
