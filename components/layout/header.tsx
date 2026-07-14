"use client";

import { LogOut, Menu } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { ROLES } from "@/lib/auth/rbac";
import type { SessionPayload } from "@/lib/auth/jwt";

export function Header({
  session,
  onMenuClick,
}: {
  session: SessionPayload;
  onMenuClick: () => void;
}) {
  const roleLabel = ROLES[session.role]?.label ?? session.role;

  return (
    <header className="flex h-14 shrink-0 items-center justify-between bg-brand px-4 text-brand-foreground sm:px-5">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="القائمة"
          className="rounded-md p-1.5 hover:bg-brand-foreground/15 md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <h1 className="text-sm font-semibold sm:text-base">
          نظام تخطيط موارد المؤسسة
        </h1>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-foreground/20 text-sm font-medium">
            {session.name.charAt(0)}
          </div>
          <div className="hidden text-right leading-tight sm:block">
            <div className="text-sm font-medium">{session.name}</div>
            <div className="text-xs opacity-80">{roleLabel}</div>
          </div>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-1.5 rounded-md bg-brand-foreground/15 px-3 py-1.5 text-sm transition-colors hover:bg-brand-foreground/25"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">خروج</span>
          </button>
        </form>
      </div>
    </header>
  );
}
