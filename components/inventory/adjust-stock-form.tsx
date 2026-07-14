"use client";

import { useActionState } from "react";
import { TriangleAlert, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { adjustStock, type FormState } from "@/app/actions/inventory";

export function AdjustStockForm({ productId }: { productId: number }) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    adjustStock,
    undefined,
  );
  const done = state !== undefined && !state.error;

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">التعديل (+ / −)</label>
          <input
            name="delta"
            type="number"
            required
            placeholder="مثال: 5 أو -3"
            className="input"
            dir="ltr"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">ملاحظة</label>
          <input name="note" className="input" placeholder="سبب التعديل (اختياري)" />
        </div>
      </div>

      {state?.error && (
        <div className="flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}
      {done && (
        <div className="flex items-center gap-2 rounded-md bg-primary/10 px-3 py-2 text-sm text-primary">
          <Check className="h-4 w-4 shrink-0" />
          تم تعديل الرصيد وتسجيل الحركة.
        </div>
      )}

      <Button type="submit" variant="outline" disabled={pending}>
        {pending ? "جارٍ..." : "تطبيق التعديل"}
      </Button>
    </form>
  );
}
