import Link from "next/link";
import { UserPlus, TriangleAlert } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { ROLES, type RoleName } from "@/lib/auth/rbac";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  // Only users with "users.manage" (admins) reach this — others are redirected.
  await requirePermission("users.manage");
  const { error } = await searchParams;

  const users = await prisma.user.findMany({
    orderBy: { id: "asc" },
    include: { role: true, _count: { select: { permissions: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">المستخدمون والأدوار</h2>
          <p className="text-muted-foreground">
            إدارة الحسابات وصلاحياتها (متاحة لمدير النظام فقط).
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/users/new" />}>
          <UserPlus className="h-4 w-4" />
          إضافة مستخدم
        </Button>
      </div>

      {error === "self" && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          لا يمكنك حذف حسابك الخاص.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">قائمة المستخدمين ({users.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">الاسم</th>
                  <th className="px-4 py-3 font-medium">البريد الإلكتروني</th>
                  <th className="px-4 py-3 font-medium">الدور</th>
                  <th className="px-4 py-3 font-medium">عدد الصلاحيات</th>
                  <th className="px-4 py-3 font-medium">الحالة</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{u.name}</td>
                    <td className="px-4 py-3 text-muted-foreground" dir="ltr">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs text-accent-foreground">
                        {ROLES[u.role.name as RoleName]?.label ?? u.role.name}
                      </span>
                    </td>
                    <td className="px-4 py-3">{u._count.permissions}</td>
                    <td className="px-4 py-3">
                      {u.isActive ? (
                        <span className="text-primary">نشط</span>
                      ) : (
                        <span className="text-muted-foreground">موقوف</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-left">
                      <Link
                        href={`/users/${u.id}`}
                        className="text-sm text-primary hover:underline"
                      >
                        تعديل
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
