"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { createInvoice, type InvoiceState } from "@/app/actions/sales";

type Customer = { id: number; name: string };
type Product = { id: number; name: string; sellPrice: number; stock: number };
type Row = { key: number; productId: number; qty: number; unitPrice: number };

let counter = 0;
const newRow = (): Row => ({ key: counter++, productId: 0, qty: 1, unitPrice: 0 });

export function InvoiceForm({
  customers,
  products,
}: {
  customers: Customer[];
  products: Product[];
}) {
  const [state, formAction, pending] = useActionState<InvoiceState, FormData>(
    createInvoice,
    undefined,
  );
  const [rows, setRows] = useState<Row[]>([newRow()]);
  const [discount, setDiscount] = useState(0);
  const productById = new Map(products.map((p) => [p.id, p]));

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }
  function onPickProduct(key: number, productId: number) {
    const p = productById.get(productId);
    updateRow(key, { productId, unitPrice: p ? p.sellPrice : 0 });
  }

  const subtotal = rows.reduce((s, r) => s + r.qty * r.unitPrice, 0);
  const total = Math.max(0, subtotal - discount);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">العميل</label>
          <select name="customerId" required className="input" defaultValue="">
            <option value="" disabled>
              — اختر عميلاً —
            </option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">أصناف الفاتورة</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => setRows((rs) => [...rs, newRow()])}>
            <Plus className="h-4 w-4" />
            إضافة صنف
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="text-right text-muted-foreground">
              <tr>
                <th className="p-2 font-medium">الصنف</th>
                <th className="p-2 font-medium">المتاح</th>
                <th className="p-2 font-medium">الكمية</th>
                <th className="p-2 font-medium">سعر الوحدة</th>
                <th className="p-2 font-medium">الإجمالي</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const p = productById.get(r.productId);
                const insufficient = p ? r.qty > p.stock : false;
                return (
                  <tr key={r.key} className="border-t">
                    <td className="p-2">
                      <select
                        name="productId"
                        required
                        className="input"
                        value={r.productId || ""}
                        onChange={(e) => onPickProduct(r.key, Number(e.target.value))}
                      >
                        <option value="" disabled>
                          — اختر —
                        </option>
                        {products.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            {prod.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className={`p-2 ${insufficient ? "text-destructive" : "text-muted-foreground"}`}>
                      {p ? p.stock : "—"}
                    </td>
                    <td className="p-2">
                      <input
                        name="qty"
                        type="number"
                        min={1}
                        required
                        value={r.qty}
                        onChange={(e) => updateRow(r.key, { qty: Number(e.target.value) })}
                        className="input w-20"
                        dir="ltr"
                      />
                    </td>
                    <td className="p-2">
                      <input
                        name="unitPrice"
                        type="number"
                        min={0}
                        step="0.01"
                        value={r.unitPrice}
                        onChange={(e) => updateRow(r.key, { unitPrice: Number(e.target.value) })}
                        className="input w-28"
                        dir="ltr"
                      />
                    </td>
                    <td className="p-2 whitespace-nowrap">{money(r.qty * r.unitPrice)}</td>
                    <td className="p-2">
                      <button
                        type="button"
                        onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : rs))}
                        className="text-muted-foreground hover:text-destructive"
                        aria-label="حذف"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2 border-t pt-4 text-sm">
        <div className="flex w-full max-w-xs items-center justify-between">
          <span className="text-muted-foreground">الإجمالي الفرعي</span>
          <span className="font-medium">{money(subtotal)}</span>
        </div>
        <div className="flex w-full max-w-xs items-center justify-between gap-2">
          <span className="text-muted-foreground">الخصم</span>
          <input
            name="discount"
            type="number"
            min={0}
            step="0.01"
            value={discount}
            onChange={(e) => setDiscount(Number(e.target.value) || 0)}
            className="input w-28"
            dir="ltr"
          />
        </div>
        <div className="flex w-full max-w-xs items-center justify-between border-t pt-2 text-base font-bold">
          <span>الإجمالي</span>
          <span>{money(total)}</span>
        </div>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ..." : "حفظ الفاتورة"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/sales" />}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}
