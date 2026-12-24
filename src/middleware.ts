import { NextResponse, type NextRequest } from "next/server";
import { canOpenPage, canUseApi, isPublicApi } from "@/lib/access";
import { DEMO_MESSAGE, isDemoMode } from "@/lib/demo";
import { getSession } from "@/lib/session";

const DEMO_ALLOWED_POST = [
  "/api/auth/admin-login",
  "/api/auth/customer-login",
  "/api/auth/demo-login",
  "/api/auth/logout",
];

// Dipanggil setelah pemeriksaan akses, supaya aturan login tetap berlaku di mode demo.
const allowApi = (path: string, method: string) =>
  isDemoMode &&
  method !== "GET" &&
  method !== "HEAD" &&
  !DEMO_ALLOWED_POST.includes(path)
    ? NextResponse.json({ error: DEMO_MESSAGE }, { status: 403 })
    : NextResponse.next();

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/api")) {
    if (isPublicApi(pathname, request.method)) {
      return allowApi(pathname, request.method);
    }
    const session = await getSession(request);
    if (!session) {
      return NextResponse.json(
        { error: "Silakan login terlebih dahulu" },
        { status: 401 },
      );
    }
    if (!canUseApi(session, pathname, request.method)) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }
    return allowApi(pathname, request.method);
  }

  if (pathname === "/admin/login") return NextResponse.next();

  const session = await getSession(request);
  if (canOpenPage(session, pathname)) return NextResponse.next();

  const target = pathname.startsWith("/profile")
    ? "/login"
    : session?.kind === "staff"
      ? "/admin/dashboard"
      : "/admin/login";
  return NextResponse.redirect(new URL(target, request.url));
}

export const config = {
  matcher: [
    "/api/:path*",
    "/admin/:path*",
    "/sales/:path*",
    "/inventory/:path*",
    "/manufacture/:path*",
    "/project/:path*",
    "/accounting/:path*",
    "/profile/:path*",
  ],
};
