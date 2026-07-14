import { NextResponse, type NextRequest } from "next/server";
import { decryptSession } from "@/lib/auth/jwt";

// Optimistic auth gate (Next.js 16 renamed middleware → proxy).
// Reads the session cookie only — no DB calls. Real authorization checks
// live in the pages/actions via lib/auth/session.ts.
export async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;
  const isLoginPage = path === "/login";

  const token = req.cookies.get("session")?.value;
  const session = await decryptSession(token);

  // Not signed in → force to /login (except when already there).
  if (!session && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // Signed in but on /login → send to the dashboard.
  if (session && isLoginPage) {
    return NextResponse.redirect(new URL("/", req.nextUrl));
  }

  return NextResponse.next();
}

export const config = {
  // Run on everything except API routes, Next internals, and static assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.svg$).*)"],
};
