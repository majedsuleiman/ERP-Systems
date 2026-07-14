"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/session";

export type FormState = { error?: string } | undefined;

const ProductSchema = z.object({
  sku: z.string().trim().min(1, { message: "الكود مطلوب" }),
  name: z.string().trim().min(2, { message: "الاسم قصير جداً" }),
  categoryId: z.coerce.number().int().positive().optional(),
  costPrice: z.coerce.number().min(0, { message: "سعر غير صالح" }),
  sellPrice: z.coerce.number().min(0, { message: "سعر غير صالح" }),
  reorderLevel: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(0),
});

function parseCategory(formData: FormData): number | null {
  const raw = formData.get("categoryId");
  const n = Number(raw);
  return raw && Number.isInteger(n) && n > 0 ? n : null;
}

export async function createProduct(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("inventory.create");

  const parsed = ProductSchema.safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || undefined,
    costPrice: formData.get("costPrice"),
    sellPrice: formData.get("sellPrice"),
    reorderLevel: formData.get("reorderLevel"),
    stock: formData.get("stock"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const { sku, name, costPrice, sellPrice, reorderLevel, stock } = parsed.data;

  const clash = await prisma.product.findUnique({ where: { sku } });
  if (clash) return { error: "كود الصنف مستخدم بالفعل" };

  const product = await prisma.product.create({
    data: {
      sku,
      name,
      categoryId: parseCategory(formData),
      costPrice,
      sellPrice,
      reorderLevel,
      stock,
    },
  });

  // Record the opening balance as an initial stock movement.
  if (stock > 0) {
    await prisma.stockMovement.create({
      data: {
        productId: product.id,
        type: "in",
        qty: stock,
        refType: "manual",
        note: "رصيد افتتاحي",
      },
    });
  }

  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function updateProduct(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("inventory.update");

  const productId = Number(formData.get("productId"));
  if (!Number.isInteger(productId)) return { error: "صنف غير صالح" };

  // Note: stock is not edited here — use the adjust action so a movement is
  // always recorded. We only update descriptive fields + prices.
  const parsed = ProductSchema.omit({ stock: true }).safeParse({
    sku: formData.get("sku"),
    name: formData.get("name"),
    categoryId: formData.get("categoryId") || undefined,
    costPrice: formData.get("costPrice"),
    sellPrice: formData.get("sellPrice"),
    reorderLevel: formData.get("reorderLevel"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" };
  }
  const { sku, name, costPrice, sellPrice, reorderLevel } = parsed.data;

  const clash = await prisma.product.findFirst({
    where: { sku, NOT: { id: productId } },
  });
  if (clash) return { error: "كود الصنف مستخدم بالفعل" };

  await prisma.product.update({
    where: { id: productId },
    data: {
      sku,
      name,
      categoryId: parseCategory(formData),
      costPrice,
      sellPrice,
      reorderLevel,
      isActive: formData.get("isActive") === "on",
    },
  });

  revalidatePath("/inventory");
  redirect("/inventory");
}

// Manual stock adjustment → always records a StockMovement.
export async function adjustStock(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("inventory.update");

  const productId = Number(formData.get("productId"));
  const delta = Number(formData.get("delta"));
  const note = String(formData.get("note") ?? "").trim();

  if (!Number.isInteger(productId)) return { error: "صنف غير صالح" };
  if (!Number.isInteger(delta) || delta === 0) {
    return { error: "أدخل كمية تعديل صحيحة (موجبة أو سالبة)" };
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) return { error: "الصنف غير موجود" };
  if (product.stock + delta < 0) {
    return { error: "لا يمكن أن يصبح الرصيد سالباً" };
  }

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: { stock: { increment: delta } },
    }),
    prisma.stockMovement.create({
      data: {
        productId,
        type: "adjust",
        qty: delta,
        refType: "manual",
        note: note || "تعديل يدوي",
      },
    }),
  ]);

  revalidatePath("/inventory");
  revalidatePath(`/inventory/${productId}`);
  return { error: undefined };
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requirePermission("inventory.delete");
  const productId = Number(formData.get("productId"));
  // Block deletion if the product was ever sold/purchased (keeps history intact).
  const used = await prisma.salesItem.findFirst({ where: { productId } });
  const usedP = await prisma.purchaseItem.findFirst({ where: { productId } });
  if (used || usedP) {
    redirect(`/inventory/${productId}?error=inuse`);
  }
  await prisma.stockMovement.deleteMany({ where: { productId } });
  await prisma.product.delete({ where: { id: productId } });
  revalidatePath("/inventory");
  redirect("/inventory");
}

export async function createCategory(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission("inventory.create");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2) return { error: "اسم التصنيف قصير جداً" };
  const exists = await prisma.category.findUnique({ where: { name } });
  if (exists) return { error: "التصنيف موجود بالفعل" };
  await prisma.category.create({ data: { name } });
  revalidatePath("/inventory/categories");
  return { error: undefined };
}
