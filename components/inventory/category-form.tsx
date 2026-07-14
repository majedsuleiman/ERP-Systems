"use client";

import { useActionState } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createCategory, type FormState } from "@/app/actions/inventory";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    createCategory,
    undefined,
  );

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <div className="flex-1 space-y-1.5">
        <label className="text-sm font-medium">اسم التصنيف</label>
        <input name="name" required className="input" placeholder="مثال: أجهزة كهربائية" />
      </div>
      <Button type="submit" disabled={pending}>
        {pending ? "جارٍ..." : "إضافة"}
      </Button>
      {state?.error && (
        <div className="flex w-full items-center gap-2 text-sm text-destructive">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {state.error}
        </div>
      )}
    </form>
  );
}
