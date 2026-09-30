import { NextResponse, type NextRequest } from "next/server";
import { decodeSession, SESSION_COOKIE } from "@/lib/session";

// Optimistic route guard. Pages and actions re-check the session on the server.
const PUBLIC = ["/login", "/verify"];

export function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const session = decodeSession(req.cookies.get(SESSION_COOKIE)?.value);
  const isPublic = PUBLIC.some((p) => path === p || path.startsWith(p + "/"));

  if (!session && !isPublic) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }
  if (session && (path === "/login" || path === "/")) {
    const dest = session.ws === "company" ? "/company" : session.ws === "gov" ? "/gov" : session.ws === "admin" ? "/admin" : "/workspaces";
    return NextResponse.redirect(new URL(dest, req.nextUrl));
  }
  for (const [prefix, ws] of [["/company", "company"], ["/gov", "gov"], ["/admin", "admin"]] as const) {
    if (session && path.startsWith(prefix) && session.ws !== ws) {
      return NextResponse.redirect(new URL("/workspaces", req.nextUrl));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico|woff2?)$).*)"],
};
