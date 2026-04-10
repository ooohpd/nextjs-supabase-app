import { Badge } from "@/components/ui/badge";
import { type EventStatus } from "@/types";

interface StatusBadgeProps {
  status: EventStatus;
}

/** 이벤트 상태별 뱃지 표시 설정 */
const STATUS_CONFIG: Record<EventStatus, { label: string; className: string }> =
  {
    upcoming: {
      label: "예정",
      className:
        "bg-blue-100 text-blue-700 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400",
    },
    ongoing: {
      label: "진행 중",
      className:
        "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400",
    },
    ended: {
      label: "종료",
      className:
        "bg-gray-100 text-gray-600 hover:bg-gray-100 dark:bg-gray-800 dark:text-gray-400",
    },
  };

/**
 * 이벤트 상태 뱃지 컴포넌트
 * upcoming(예정), ongoing(진행 중), ended(종료) 상태를 색상으로 구분합니다.
 */
export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];

  return (
    <Badge variant="secondary" className={config.className}>
      {config.label}
    </Badge>
  );
}
