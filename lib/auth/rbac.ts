// ─────────────────────────────────────────────────────────────
// Roles & Permissions — single source of truth.
// Used by the app (UI + API guards) and by the database seed.
// Permission keys follow the "module.action" pattern.
// ─────────────────────────────────────────────────────────────

export type PermissionKey =
  | "users.manage"
  | "inventory.read"
  | "inventory.create"
  | "inventory.update"
  | "inventory.delete"
  | "sales.read"
  | "sales.create"
  | "sales.update"
  | "sales.delete"
  | "purchases.read"
  | "purchases.create"
  | "purchases.update"
  | "purchases.delete"
  | "reports.read";

export type RoleName = "admin" | "accountant" | "storekeeper" | "sales";

// Every permission with a human-readable (Arabic) description.
export const PERMISSIONS: Record<PermissionKey, string> = {
  "users.manage": "إدارة المستخدمين والأدوار",
  "inventory.read": "عرض المخزون",
  "inventory.create": "إضافة أصناف",
  "inventory.update": "تعديل الأصناف",
  "inventory.delete": "حذف الأصناف",
  "sales.read": "عرض المبيعات",
  "sales.create": "إنشاء فواتير بيع",
  "sales.update": "تعديل فواتير البيع",
  "sales.delete": "حذف فواتير البيع",
  "purchases.read": "عرض المشتريات",
  "purchases.create": "إنشاء أوامر شراء",
  "purchases.update": "تعديل أوامر الشراء",
  "purchases.delete": "حذف أوامر الشراء",
  "reports.read": "عرض التقارير",
};

export const ALL_PERMISSIONS = Object.keys(PERMISSIONS) as PermissionKey[];

// Each role, its Arabic label, and the permissions it grants.
export const ROLES: Record<
  RoleName,
  { label: string; description: string; permissions: PermissionKey[] }
> = {
  admin: {
    label: "مدير النظام",
    description: "صلاحية كاملة على كل الوحدات",
    permissions: ALL_PERMISSIONS,
  },
  accountant: {
    label: "محاسب",
    description: "الاطلاع على المبيعات والمشتريات والتقارير",
    permissions: ["sales.read", "purchases.read", "inventory.read", "reports.read"],
  },
  storekeeper: {
    label: "أمين مخزن",
    description: "إدارة المخزون واستلام المشتريات",
    permissions: [
      "inventory.read",
      "inventory.create",
      "inventory.update",
      "purchases.read",
      "purchases.create",
    ],
  },
  sales: {
    label: "مندوب مبيعات",
    description: "إنشاء وعرض فواتير البيع",
    permissions: ["sales.read", "sales.create", "inventory.read", "reports.read"],
  },
};

export const ROLE_NAMES = Object.keys(ROLES) as RoleName[];

/** Does this set of permission keys include the required one? */
export function can(permissions: string[], required: PermissionKey): boolean {
  return permissions.includes(required);
}
