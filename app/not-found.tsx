import Link from "next/link";
import { Button } from "@/components/ui/button";

/**
 * 404 Not Found 페이지
 * 존재하지 않는 경로 접근 시 표시됩니다.
 */
export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
      <div className="text-center">
        <p className="text-muted-foreground mb-2 text-sm font-medium">404</p>
        <h2 className="mb-2 text-2xl font-bold">페이지를 찾을 수 없습니다</h2>
        <p className="text-muted-foreground mb-6">
          요청하신 페이지가 존재하지 않거나 이동되었습니다.
        </p>
        <Button asChild>
          <Link href="/">홈으로 이동</Link>
        </Button>
      </div>
    </div>
  );
}
