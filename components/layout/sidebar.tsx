"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { navItems } from "./nav-items";
import type { SessionPayload } from "@/lib/auth/jwt";

export function Sidebar({
  session,
  open,
  onNavigate,
}: {
  session: SessionPayload;
  open: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  // Only show links the user is allowed to see.
  const items = navItems.filter(
    (item) => item.permission === null || session.permissions.includes(item.permission),
  );

  return (
    <aside
      className={cn(
        "w-64 shrink-0 flex-col border-l bg-sidebar text-sidebar-foreground md:static md:z-auto md:flex",
        // Mobile: a fixed drawer when open, hidden when closed.
        // Desktop (md+): always a static column.
        open ? "fixed inset-y-0 right-0 z-50 flex" : "hidden md:flex",
      )}
    >
      <div className="flex h-14 items-center gap-2 border-b px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
          ERP
        </div>
        <span className="text-base font-semibold">نظام ERP</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              aria-disabled={!item.ready}
              tabIndex={item.ready ? undefined : -1}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active && "bg-sidebar-accent text-sidebar-accent-foreground",
                !active && item.ready &&
                  "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                !item.ready && "cursor-not-allowed text-muted-foreground/70",
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="flex-1">{item.label}</span>
              {!item.ready && (
                <span className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
                  قريباً
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t p-3 text-center text-xs text-muted-foreground">
        النسخة 0.1.0
      </div>
    </aside>
  );
}
