"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/session";

export type FormState = { error?: string } | undefined;

const CustomerSchema = z.object({
  name: z.string().trim().min(2, { message: "الاسم قصير جداً" }),
  phone: z.string().trim().optional(),
  email: z.union([z.email(), z.literal("")]).optional(),
});

function parse(formData: FormData) {
  return CustomerSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone") || undefined,
    email: formData.get("email") || undefined,
  });
}

export async function createCustomer(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("sales.create");
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.customer.create({
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
    },
  });
  revalidatePath("/customers");
  redirect("/customers");
}

export async function updateCustomer(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("sales.create");
  const id = Number(formData.get("customerId"));
  if (!Number.isInteger(id)) return { error: "عميل غير صالح" };
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  await prisma.customer.update({
    where: { id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
    },
  });
  revalidatePath("/customers");
  redirect("/customers");
}

export async function deleteCustomer(formData: FormData): Promise<void> {
  await requirePermission("sales.create");
  const id = Number(formData.get("customerId"));
  const hasInvoices = await prisma.salesInvoice.findFirst({ where: { customerId: id } });
  if (hasInvoices) redirect(`/customers/${id}?error=inuse`);
  await prisma.customer.delete({ where: { id } });
  revalidatePath("/customers");
  redirect("/customers");
}
