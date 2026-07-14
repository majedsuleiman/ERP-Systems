"use client";

import { useActionState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/app/actions/inventory";

type Category = { id: number; name: string };

type Initial = {
  productId?: number;
  sku: string;
  name: string;
  categoryId: number | null;
  costPrice: number;
  sellPrice: number;
  reorderLevel: number;
  stock: number;
  isActive: boolean;
};

export function ProductForm({
  mode,
  action,
  categories,
  initial,
}: {
  mode: "create" | "edit";
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  categories: Category[];
  initial: Initial;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-5">
      {initial.productId != null && (
        <input type="hidden" name="productId" value={initial.productId} />
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="كود الصنف (SKU)">
          <input name="sku" defaultValue={initial.sku} required className="input" dir="ltr" />
        </Field>
        <Field label="اسم الصنف">
          <input name="name" defaultValue={initial.name} required className="input" />
        </Field>
        <Field label="التصنيف">
          <select name="categoryId" defaultValue={initial.categoryId ?? ""} className="input">
            <option value="">— بدون تصنيف —</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="حد إعادة الطلب">
          <input
            name="reorderLevel"
            type="number"
            min={0}
            defaultValue={initial.reorderLevel}
            className="input"
          />
        </Field>
        <Field label="سعر التكلفة">
          <input
            name="costPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={initial.costPrice}
            className="input"
          />
        </Field>
        <Field label="سعر البيع">
          <input
            name="sellPrice"
            type="number"
            min={0}
            step="0.01"
            defaultValue={initial.sellPrice}
            className="input"
          />
        </Field>
        {mode === "create" && (
          <Field label="الرصيد الافتتاحي">
            <input
              name="stock"
              type="number"
              min={0}
              defaultValue={initial.stock}
              className="input"
            />
          </Field>
        )}
      </div>

      {mode === "edit" && (
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={initial.isActive}
            className="h-4 w-4 accent-[var(--primary)]"
          />
          الصنف نشط
        </label>
      )}

      {state?.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "جارٍ الحفظ..." : mode === "create" ? "إضافة الصنف" : "حفظ"}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/inventory" />}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{label}</label>
      {children}
    </div>
  );
}
