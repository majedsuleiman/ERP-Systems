"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/auth/password";
import { requirePermission, getSession } from "@/lib/auth/session";
import { ALL_PERMISSIONS, ROLE_NAMES } from "@/lib/auth/rbac";

export type UserFormState = { error?: string } | undefined;

const passwordRule = z
  .string()
  .min(8, { message: "كلمة المرور 8 أحرف على الأقل" })
  .regex(/[a-zA-Z]/, { message: "يجب أن تحتوي على حرف" })
  .regex(/[0-9]/, { message: "يجب أن تحتوي على رقم" });

const BaseSchema = z.object({
  name: z.string().trim().min(2, { message: "الاسم قصير جداً" }),
  email: z.email({ message: "بريد إلكتروني غير صالح" }).trim().toLowerCase(),
  roleName: z.enum(ROLE_NAMES as [string, ...string[]]),
});

// Keep only permission keys we actually recognize.
function readPermissions(formData: FormData): string[] {
  const keys = formData.getAll("permissions").map(String);
  return ALL_PERMISSIONS.filter((p) => keys.includes(p));
}

async function permissionIds(keys: string[]): Promise<number[]> {
  if (keys.length === 0) return [];
  const rows = await prisma.permission.findMany({
    where: { key: { in: keys } },
    select: { id: true },
  });
  return rows.map((r) => r.id);
}

export async function createUser(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requirePermission("users.manage");

  const parsed = BaseSchema.extend({ password: passwordRule }).safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    roleName: formData.get("roleName"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const { name, email, roleName, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return { error: "البريد الإلكتروني مستخدم بالفعل" };

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) return { error: "الدور غير موجود" };

  const ids = await permissionIds(readPermissions(formData));
  const passwordHash = await hashPassword(password);

  await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      roleId: role.id,
      isActive: formData.get("isActive") === "on",
      permissions: { create: ids.map((permissionId) => ({ permissionId })) },
    },
  });

  revalidatePath("/users");
  redirect("/users");
}

export async function updateUser(
  _prev: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requirePermission("users.manage");

  const userId = Number(formData.get("userId"));
  if (!Number.isInteger(userId)) return { error: "مستخدم غير صالح" };

  const parsed = BaseSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    roleName: formData.get("roleName"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const { name, email, roleName } = parsed.data;

  // Email must stay unique across other accounts.
  const clash = await prisma.user.findFirst({
    where: { email, NOT: { id: userId } },
  });
  if (clash) return { error: "البريد الإلكتروني مستخدم بالفعل" };

  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) return { error: "الدور غير موجود" };

  // Optional password reset.
  const newPassword = String(formData.get("password") ?? "");
  let passwordHash: string | undefined;
  if (newPassword.length > 0) {
    const pw = passwordRule.safeParse(newPassword);
    if (!pw.success) return { error: pw.error.issues[0]?.message };
    passwordHash = await hashPassword(newPassword);
  }

  const ids = await permissionIds(readPermissions(formData));

  // Replace the account's effective permissions in one transaction.
  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        name,
        email,
        roleId: role.id,
        isActive: formData.get("isActive") === "on",
        ...(passwordHash ? { passwordHash } : {}),
      },
    }),
    prisma.userPermission.deleteMany({ where: { userId } }),
    prisma.userPermission.createMany({
      data: ids.map((permissionId) => ({ userId, permissionId })),
    }),
  ]);

  revalidatePath("/users");
  redirect("/users");
}

export async function deleteUser(formData: FormData): Promise<void> {
  await requirePermission("users.manage");
  const userId = Number(formData.get("userId"));
  const session = await getSession();

  // Never let an admin delete their own account.
  if (session && session.userId === userId) {
    redirect("/users?error=self");
  }

  await prisma.user.delete({ where: { id: userId } });
  revalidatePath("/users");
  redirect("/users");
}
