"use client";

import { useActionState } from "react";
import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { FormState } from "@/app/actions/suppliers";

type Initial = { supplierId?: number; name: string; phone: string };

export function SupplierForm({
  action,
  initial,
  submitLabel,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  initial: Initial;
  submitLabel: string;
}) {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    action,
    undefined,
  );

  return (
    <form action={formAction} className="space-y-4">
      {initial.supplierId != null && (
        <input type="hidden" name="supplierId" value={initial.supplierId} />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">الاسم</label>
          <input name="name" defaultValue={initial.name} required className="input" />
        </div>
        <div className="space-y-1.5">
          <label className="text-sm font-medium">الهاتف</label>
          <input name="phone" defaultValue={initial.phone} className="input" dir="ltr" />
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
          {pending ? "جارٍ الحفظ..." : submitLabel}
        </Button>
        <Button variant="outline" nativeButton={false} render={<Link href="/suppliers" />}>
          إلغاء
        </Button>
      </div>
    </form>
  );
}
