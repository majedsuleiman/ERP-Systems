import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Truck,
  Factory,
  BarChart3,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import type { PermissionKey } from "@/lib/auth/rbac";

export type NavItem = {
  /** Arabic label shown in the sidebar. */
  label: string;
  href: string;
  icon: LucideIcon;
  /** Permission required to see this link (null = everyone signed in). */
  permission: PermissionKey | null;
  ready: boolean;
};

// Sidebar links. Visibility is filtered by the user's permissions at render.
export const navItems: NavItem[] = [
  { label: "لوحة التحكم", href: "/", icon: LayoutDashboard, permission: null, ready: true },
  { label: "المستخدمون", href: "/users", icon: ShieldCheck, permission: "users.manage", ready: true },
  { label: "المخزون", href: "/inventory", icon: Package, permission: "inventory.read", ready: true },
  { label: "المبيعات", href: "/sales", icon: ShoppingCart, permission: "sales.read", ready: true },
  { label: "العملاء", href: "/customers", icon: Users, permission: "sales.read", ready: true },
  { label: "المشتريات", href: "/purchases", icon: Truck, permission: "purchases.read", ready: true },
  { label: "الموردون", href: "/suppliers", icon: Factory, permission: "purchases.read", ready: true },
  { label: "التقارير", href: "/reports", icon: BarChart3, permission: "reports.read", ready: true },
];
