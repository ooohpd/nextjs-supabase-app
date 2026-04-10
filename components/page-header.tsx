import { type ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  /** 부제목 텍스트 또는 ReactNode */
  description?: string | ReactNode;
  action?: ReactNode;
}

/**
 * 페이지 상단 헤더 컴포넌트
 * 제목, 부제목, 우측 액션 버튼 영역을 포함합니다.
 */
export function PageHeader({ title, description, action }: PageHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {description && (
          <p className="text-muted-foreground mt-1 text-sm">{description}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
