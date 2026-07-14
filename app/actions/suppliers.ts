"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/session";

export type FormState = { error?: string } | undefined;

const SupplierSchema = z.object({
  name: z.string().trim().min(2, { message: "الاسم قصير جداً" }),
  phone: z.string().trim().optional(),
});

export async function createSupplier(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("purchases.create");
  const parsed = SupplierSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.supplier.create({
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
  });
  revalidatePath("/suppliers");
  redirect("/suppliers");
}

export async function updateSupplier(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("purchases.create");
  const id = Number(formData.get("supplierId"));
  if (!Number.isInteger(id)) return { error: "مورد غير صالح" };
  const parsed = SupplierSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.supplier.update({
    where: { id },
    data: { name: parsed.data.name, phone: parsed.data.phone || null },
  });
  revalidatePath("/suppliers");
  redirect("/suppliers");
}

export async function deleteSupplier(formData: FormData): Promise<void> {
  await requirePermission("purchases.create");
  const id = Number(formData.get("supplierId"));
  const hasOrders = await prisma.purchaseOrder.findFirst({ where: { supplierId: id } });
  if (hasOrders) redirect(`/suppliers/${id}?error=inuse`);
  await prisma.supplier.delete({ where: { id } });
  revalidatePath("/suppliers");
  redirect("/suppliers");
}
