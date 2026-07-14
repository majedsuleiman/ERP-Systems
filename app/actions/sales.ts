"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth/session";
import { docNumber } from "@/lib/format";

export type InvoiceState = { error?: string } | undefined;

const HeaderSchema = z.object({
  customerId: z.coerce.number().int().positive({ message: "اختر عميلاً" }),
  discount: z.coerce.number().min(0).default(0),
});

type Line = { productId: number; qty: number; unitPrice: number };

// Parse the repeated line-item fields into clean rows (qty > 0 only).
function readLines(formData: FormData): Line[] {
  const ids = formData.getAll("productId").map(Number);
  const qtys = formData.getAll("qty").map(Number);
  const prices = formData.getAll("unitPrice").map(Number);
  const lines: Line[] = [];
  for (let i = 0; i < ids.length; i++) {
    const productId = ids[i];
    const qty = qtys[i];
    const unitPrice = prices[i];
    if (Number.isInteger(productId) && productId > 0 && Number.isInteger(qty) && qty > 0) {
      lines.push({ productId, qty, unitPrice: Number.isFinite(unitPrice) && unitPrice >= 0 ? unitPrice : 0 });
    }
  }
  return lines;
}

export async function createInvoice(
  _prev: InvoiceState,
  formData: FormData,
): Promise<InvoiceState> {
  const session = await requirePermission("sales.create");

  const header = HeaderSchema.safeParse({
    customerId: formData.get("customerId"),
    discount: formData.get("discount") || 0,
  });
  if (!header.success) return { error: header.error.issues[0]?.message };

  const lines = readLines(formData);
  if (lines.length === 0) return { error: "أضف صنفاً واحداً على الأقل" };

  // Merge duplicate products and load current stock/prices.
  const products = await prisma.product.findMany({
    where: { id: { in: lines.map((l) => l.productId) } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  let subtotal = 0;
  for (const line of lines) {
    const product = byId.get(line.productId);
    if (!product) return { error: "صنف غير موجود في الفاتورة" };
    if (product.stock < line.qty) {
      return { error: `الرصيد غير كافٍ للصنف «${product.name}» (المتاح: ${product.stock})` };
    }
    subtotal += line.qty * line.unitPrice;
  }

  const discount = Math.min(header.data.discount, subtotal);
  const total = subtotal - discount;

  let invoiceId = 0;
  await prisma.$transaction(async (tx) => {
    const invoice = await tx.salesInvoice.create({
      data: {
        number: "INV-TEMP",
        customerId: header.data.customerId,
        userId: session.userId,
        subtotal,
        discount,
        total,
      },
    });
    invoiceId = invoice.id;

    await tx.salesInvoice.update({
      where: { id: invoice.id },
      data: { number: docNumber("INV", invoice.id) },
    });

    for (const line of lines) {
      await tx.salesItem.create({
        data: {
          invoiceId: invoice.id,
          productId: line.productId,
          qty: line.qty,
          unitPrice: line.unitPrice,
          lineTotal: line.qty * line.unitPrice,
        },
      });
      // Deduct stock + record an "out" movement.
      await tx.product.update({
        where: { id: line.productId },
        data: { stock: { decrement: line.qty } },
      });
      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          type: "out",
          qty: -line.qty,
          refType: "sale",
          refId: invoice.id,
          note: docNumber("INV", invoice.id),
        },
      });
    }

    // Add the invoice total to the customer's outstanding balance.
    await tx.customer.update({
      where: { id: header.data.customerId },
      data: { balance: { increment: total } },
    });
  });

  revalidatePath("/sales");
  revalidatePath("/inventory");
  redirect(`/sales/${invoiceId}`);
}
