import { requireSession } from "@/lib/auth/session";
import { AppShell } from "@/components/layout/app-shell";

// Every route inside this group requires a session. The shell (sidebar +
// header) is rendered here so the login page (outside the group) stays clean.
export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();
  return <AppShell session={session}>{children}</AppShell>;
}
