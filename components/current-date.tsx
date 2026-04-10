"use client";

/**
 * 현재 날짜를 한국어 형식으로 표시하는 클라이언트 컴포넌트
 * Next.js 16의 정적 프리렌더링 시 new Date() 사용 제한으로 인해 분리합니다.
 */
export function CurrentDate() {
  const today = new Date().toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  return <span>{today}</span>;
}
