import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  encryptSession,
  decryptSession,
  type SessionPayload,
} from "./jwt";
import { can, type PermissionKey } from "./rbac";

const COOKIE_NAME = "session";
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

/** Create the signed session cookie after a successful login. */
export async function createSession(payload: SessionPayload): Promise<void> {
  const expiresAt = new Date(Date.now() + MAX_AGE_MS);
  const token = await encryptSession(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

/** Remove the session cookie (logout). */
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Read + verify the current session, or null. Memoized per request. */
export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const token = (await cookies()).get(COOKIE_NAME)?.value;
  return decryptSession(token);
});

/** Require a logged-in user; redirect to /login otherwise. */
export async function requireSession(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

/** Require a specific permission; redirect if missing. */
export async function requirePermission(
  permission: PermissionKey,
): Promise<SessionPayload> {
  const session = await requireSession();
  if (!can(session.permissions, permission)) {
    redirect("/?denied=" + encodeURIComponent(permission));
  }
  return session;
}
