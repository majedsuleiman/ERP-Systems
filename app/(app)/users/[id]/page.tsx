import { notFound } from "next/navigation";
import { requirePermission, getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateUser, deleteUser } from "@/app/actions/users";
import { UserForm } from "@/components/users/user-form";
import type { RoleName } from "@/lib/auth/rbac";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function EditUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("users.manage");
  const { id } = await params;
  const userId = Number(id);
  const session = await getSession();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { role: true, permissions: { include: { permission: true } } },
  });
  if (!user) notFound();

  const isSelf = session?.userId === user.id;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">تعديل: {user.name}</h2>
        <p className="text-muted-foreground">عدّل بيانات الحساب وصلاحياته.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات الحساب</CardTitle>
        </CardHeader>
        <CardContent>
          <UserForm
            mode="edit"
            action={updateUser}
            initial={{
              userId: user.id,
              name: user.name,
              email: user.email,
              roleName: user.role.name as RoleName,
              isActive: user.isActive,
              permissions: user.permissions.map((p) => p.permission.key),
            }}
          />
        </CardContent>
      </Card>

      {!isSelf && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">حذف الحساب</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={deleteUser}>
              <input type="hidden" name="userId" value={user.id} />
              <Button type="submit" variant="destructive">
                حذف هذا الحساب نهائياً
              </Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
