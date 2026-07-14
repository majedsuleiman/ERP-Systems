import { requirePermission } from "@/lib/auth/session";
import { createUser } from "@/app/actions/users";
import { UserForm } from "@/components/users/user-form";
import { ROLES } from "@/lib/auth/rbac";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewUserPage() {
  await requirePermission("users.manage");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">إضافة مستخدم جديد</h2>
        <p className="text-muted-foreground">
          أنشئ حساباً وحدّد صلاحياته. يمكنك اختيار دور كقالب ثم تعديل الصلاحيات.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات الحساب</CardTitle>
        </CardHeader>
        <CardContent>
          <UserForm
            mode="create"
            action={createUser}
            initial={{
              name: "",
              email: "",
              roleName: "sales",
              isActive: true,
              permissions: ROLES.sales.permissions,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
