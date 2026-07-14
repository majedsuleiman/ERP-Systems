"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Plus, Trash2, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { createOrder, type OrderState } from "@/app/actions/purchases";

type Supplier = { id: number; name: string };
type Product = { id: number; name: string; costPrice: number };
type Row = { key: number; productId: number; qty: number; unitCost: number };

let counter = 0;
const newRow = (): Row => ({ key: counter++, productId: 0, qty: 1, unitCost: 0 });

export function OrderForm({
  suppliers,
  products,
}: {
  suppliers: Supplier[];
  products: Product[];
}) {
  const [state, formAction, pending] = useActionState<OrderState, FormData>(
    createOrder,
    undefined,
  );
  const [rows, setRows] = useState<Row[]>([newRow()]);
  const productById = new Map(products.map((p) => [p.id, p]));

  function updateRow(key: number, patch: Partial<Row>) {
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }
  function onPickProduct(key: number, productId: number) {
    const p = productById.get(productId);
    updateRow(key, { productId, unitCost: p ? p.costPrice : 0 });
  }

  const total = rows.reduce((s, r) => s + r.qty * r.unitCost, 0);

  return (
    <form action={formAction} className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">المورّد</label>
          <select name="supplierId" required className="input" defaultValue="">
            <option value="" disabled>
              — اختر مورّداً —
            </option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">أصناف الأمر</h3>
          <Button type="button" variant="outline" size="sm" onClick={() => setRows((rs) => [...rs, newRow()])}>
            <Plus className="h-4 w-4" />
            إضافة صنف
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="text-right text-muted-foreground">
              <tr>
                <th className="p-2 font-medium">الصنف</th>
                <th className="p-2 font-medium">الكمية</th>
                <th className="p-2 font-medium">تكلفة الوحدة</th>
                <th className="p-2 font-medium">الإجمالي</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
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
                      name="unitCost"
                      type="number"
                      min={0}
                      step="0.01"
                      value={r.unitCost}
                      onChange={(e) => updateRow(r.key, { unitCost: Number(e.target.value) })}
                      className="input w-28"
                      dir="ltr"
                    />
                  </td>
                  <td className="p-2 whitespace-nowrap">{money(r.qty * r.unitCost)}</td>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="updateCost" className="h-4 w-4 accent-[var(--primary)]" />
        تحديث سعر تكلفة الأصناف بهذه الأسعار
      </label>

      <div className="flex items-center justify-between border-t pt-4 text-base font-bold">
        <span>إجمالي الأمر</span>
        <span>{money(total)}</span>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ..." : "استلام الأمر"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/purchases" />}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}
