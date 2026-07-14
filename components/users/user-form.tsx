"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UserFormState } from "@/app/actions/users";
import {
  ROLES,
  ROLE_NAMES,
  PERMISSIONS,
  ALL_PERMISSIONS,
  type RoleName,
  type PermissionKey,
} from "@/lib/auth/rbac";

// Group permissions by their module prefix ("sales.create" → "sales").
const MODULE_LABELS: Record<string, string> = {
  users: "المستخدمون",
  inventory: "المخزون",
  sales: "المبيعات",
  purchases: "المشتريات",
  reports: "التقارير",
};

const GROUPED = ALL_PERMISSIONS.reduce<Record<string, PermissionKey[]>>((acc, key) => {
  const mod = key.split(".")[0];
  (acc[mod] ??= []).push(key);
  return acc;
}, {});

type Initial = {
  userId?: number;
  name: string;
  email: string;
  roleName: RoleName;
  isActive: boolean;
  permissions: string[];
};

export function UserForm({
  mode,
  action,
  initial,
}: {
  mode: "create" | "edit";
  action: (state: UserFormState, formData: FormData) => Promise<UserFormState>;
  initial: Initial;
}) {
  const [state, formAction, pending] = useActionState<UserFormState, FormData>(
    action,
    undefined,
  );

  const [role, setRole] = useState<RoleName>(initial.roleName);
  const [checked, setChecked] = useState<Set<string>>(new Set(initial.permissions));

  // Picking a role fills the rights with that role's template (still editable).
  function applyRoleTemplate(next: RoleName) {
    setRole(next);
    setChecked(new Set(ROLES[next].permissions));
  }

  function toggle(key: string) {
    setChecked((prev) => {
      const s = new Set(prev);
      if (s.has(key)) s.delete(key);
      else s.add(key);
      return s;
    });
  }

  return (
    <form action={formAction} className="space-y-6">
      {initial.userId != null && (
        <input type="hidden" name="userId" value={initial.userId} />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="الاسم">
          <input
            name="name"
            defaultValue={initial.name}
            required
            className="input"
          />
        </Field>
        <Field label="البريد الإلكتروني">
          <input
            name="email"
            type="email"
            dir="ltr"
            defaultValue={initial.email}
            required
            className="input text-left"
          />
        </Field>
        <Field label="الدور (قالب الصلاحيات)">
          <select
            name="roleName"
            value={role}
            onChange={(e) => applyRoleTemplate(e.target.value as RoleName)}
            className="input"
          >
            {ROLE_NAMES.map((r) => (
              <option key={r} value={r}>
                {ROLES[r].label}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label={
            mode === "create" ? "كلمة المرور" : "كلمة مرور جديدة (اختياري)"
          }
        >
          <input
            name="password"
            type="password"
            dir="ltr"
            placeholder={mode === "edit" ? "اتركها فارغة لعدم التغيير" : "••••••••"}
            required={mode === "create"}
            className="input text-left"
          />
        </Field>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="isActive"
          defaultChecked={initial.isActive}
          className="h-4 w-4 accent-[var(--primary)]"
        />
        الحساب نشط
      </label>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">الصلاحيات ({checked.size})</h3>
          <span className="text-xs text-muted-foreground">
            اختر دوراً ليملأ الصلاحيات، ثم عدّلها كما تشاء
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Object.entries(GROUPED).map(([mod, keys]) => (
            <div key={mod} className="rounded-lg border p-3">
              <p className="mb-2 text-xs font-semibold text-muted-foreground">
                {MODULE_LABELS[mod] ?? mod}
              </p>
              <div className="space-y-1.5">
                {keys.map((key) => (
                  <label key={key} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      name="permissions"
                      value={key}
                      checked={checked.has(key)}
                      onChange={() => toggle(key)}
                      className="h-4 w-4 accent-[var(--primary)]"
                    />
                    {PERMISSIONS[key]}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending
            ? "جارٍ الحفظ..."
            : mode === "create"
              ? "إنشاء الحساب"
              : "حفظ التغييرات"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/users" />}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}
