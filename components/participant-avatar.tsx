import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { type User, type ParticipantRole } from "@/types";

interface ParticipantAvatarProps {
  user: User;
  role: ParticipantRole;
}

/** 역할별 레이블 */
const ROLE_LABEL: Record<ParticipantRole, string> = {
  host: "주최자",
  participant: "참여자",
};

/**
 * 참여자 아바타 컴포넌트
 * 사용자 프로필 이미지, 이름, 역할(주최자/참여자)을 표시합니다.
 */
export function ParticipantAvatar({ user, role }: ParticipantAvatarProps) {
  // 이름의 첫 글자를 아바타 폴백으로 사용
  const initials = user.name ? user.name.charAt(0).toUpperCase() : "?";

  return (
    <div className="flex items-center gap-3">
      <Avatar className="h-9 w-9">
        <AvatarImage src={user.avatar_url ?? undefined} alt={user.name} />
        <AvatarFallback className="bg-primary/10 text-primary text-sm font-medium">
          {initials}
        </AvatarFallback>
      </Avatar>
      <div>
        <p className="text-sm leading-none font-medium">
          {user.name || user.email}
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          {ROLE_LABEL[role]}
        </p>
      </div>
    </div>
  );
}
