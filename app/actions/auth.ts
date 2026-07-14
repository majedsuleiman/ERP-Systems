"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, deleteSession } from "@/lib/auth/session";
import type { RoleName } from "@/lib/auth/rbac";

const LoginSchema = z.object({
  email: z.email({ message: "بريد إلكتروني غير صالح" }).trim(),
  password: z.string().min(1, { message: "كلمة المرور مطلوبة" }),
});

export type LoginState = { error?: string } | undefined;

export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }

  const { email, password } = parsed.data;

  // Load the user with their role and their own effective permissions.
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      role: true,
      permissions: { include: { permission: true } },
    },
  });

  // Same generic message whether the email is unknown or the password is wrong.
  if (!user || !user.isActive) {
    return { error: "بيانات الدخول غير صحيحة" };
  }

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) {
    return { error: "بيانات الدخول غير صحيحة" };
  }

  const permissions = user.permissions.map((up) => up.permission.key);

  await createSession({
    userId: user.id,
    name: user.name,
    email: user.email,
    role: user.role.name as RoleName,
    permissions,
  });

  redirect("/");
}

export async function logout(): Promise<void> {
  await deleteSession();
  redirect("/login");
}
