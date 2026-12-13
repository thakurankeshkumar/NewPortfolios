import { NextRequest, NextResponse } from "next/server";
import { GATE, SESSION, verifyToken } from "@/lib/auth";

const hide = (req: NextRequest) => NextResponse.rewrite(new URL("/_not-found-gate", req.url));

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = await verifyToken(req.cookies.get(SESSION)?.value);
  let res: NextResponse;

  if (pathname === "/api/admin/login") {
    res = NextResponse.next();
  } else if (pathname === "/admin/login") {
    if (session) {
      res = NextResponse.redirect(new URL("/admin", req.url));
    } else {
      res = (await verifyToken(req.cookies.get(GATE)?.value)) ? NextResponse.next() : hide(req);
    }
  } else if (pathname.startsWith("/api/")) {
    res = session ? NextResponse.next() : NextResponse.json({ ok: false, error: "Your session expired. Sign in again." }, { status: 401 });
  } else {
    res = session ? NextResponse.next() : hide(req);
  }
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  return res;
}

export const config = { matcher: ["/admin/:path*", "/api/admin/:path*"] };