"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/session";
import { docNumber } from "@/lib/format";

export type OrderState = { error?: string } | undefined;

const HeaderSchema = z.object({
  supplierId: z.coerce.number().int().positive({ message: "اختر مورّداً" }),
  updateCost: z.coerce.boolean().optional(),
});

type Line = { productId: number; qty: number; unitCost: number };

function readLines(formData: FormData): Line[] {
  const ids = formData.getAll("productId").map(Number);
  const qtys = formData.getAll("qty").map(Number);
  const costs = formData.getAll("unitCost").map(Number);
  const lines: Line[] = [];
  for (let i = 0; i < ids.length; i++) {
    if (Number.isInteger(ids[i]) && ids[i] > 0 && Number.isInteger(qtys[i]) && qtys[i] > 0) {
      lines.push({
        productId: ids[i],
        qty: qtys[i],
        unitCost: Number.isFinite(costs[i]) && costs[i] >= 0 ? costs[i] : 0,
      });
    }
  }
  return lines;
}

// A purchase order is received immediately: it adds stock and records an "in"
// movement per line, all in a single transaction.
export async function createOrder(
  _prev: OrderState,
  formData: FormData,
): Promise<OrderState> {
  const session = await requirePermission("purchases.create");

  const header = HeaderSchema.safeParse({
    supplierId: formData.get("supplierId"),
    updateCost: formData.get("updateCost") === "on",
  });
  if (!header.success) return { error: header.error.issues[0]?.message };

  const lines = readLines(formData);
  if (lines.length === 0) return { error: "أضف صنفاً واحداً على الأقل" };

  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) } },
    select: { id: true },
  });
  const known = new Set(products.map((p) => p.id));
  for (const l of lines) {
    if (!known.has(l.productId)) return { error: "صنف غير موجود في الأمر" };
  }

  const total = lines.reduce((s, l) => s + l.qty * l.unitCost, 0);
  const updateCost = header.data.updateCost === true;

  let orderId = 0;
  await prisma.$transaction(async (tx) => {
    const order = await tx.purchaseOrder.create({
      data: {
        number: "PO-TEMP",
        supplierId: header.data.supplierId,
        userId: session.userId,
        total,
      },
    });
    orderId = order.id;
    await tx.purchaseOrder.update({
      where: { id: order.id },
      data: { number: docNumber("PO", order.id) },
    });

    for (const line of lines) {
      await tx.purchaseItem.create({
        data: {
          orderId: order.id,
          productId: line.productId,
          qty: line.qty,
          unitCost: line.unitCost,
          lineTotal: line.qty * line.unitCost,
        },
      });
      await tx.product.update({
        where: { id: line.productId },
        data: {
          stock: { increment: line.qty },
          ...(updateCost ? { costPrice: line.unitCost } : {}),
        },
      });
      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          type: "in",
          qty: line.qty,
          refType: "purchase",
          refId: order.id,
          note: docNumber("PO", order.id),
        },
      });
    }

    await tx.supplier.update({
      where: { id: header.data.supplierId },
      data: { balance: { increment: total } },
    });
  });

  revalidatePath("/purchases");
  revalidatePath("/inventory");
  redirect(`/purchases/${orderId}`);
}
