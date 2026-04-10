import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // 환경 변수가 설정되지 않은 경우 프록시 체크 건너뜀
  if (!hasEnvVars) {
    return supabaseResponse;
  }

  // Fluid compute 환경: 전역 변수 사용 금지, 매 요청마다 새 클라이언트 생성
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // createServerClient와 getClaims() 사이에 코드를 추가하지 마세요.
  // 세션이 예기치 않게 만료될 수 있습니다.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const { pathname } = request.nextUrl;

  // 공개 경로 정의
  const isPublicPath =
    pathname === "/" ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/join") || // 초대 링크 참여 경로는 공개
    pathname.startsWith("/admin/login"); // 관리자 로그인 페이지는 공개

  // 인증이 필요한 경로에 미인증 사용자 접근 시 로그인 페이지로 리다이렉트
  if (!isPublicPath && !user) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // IMPORTANT: supabaseResponse 객체를 반드시 그대로 반환해야 합니다.
  // 새 Response 객체를 만들 경우 쿠키를 반드시 복사하세요.
  return supabaseResponse;
}
