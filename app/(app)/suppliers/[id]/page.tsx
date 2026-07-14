import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateSupplier, deleteSupplier } from "@/app/actions/suppliers";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function EditSupplierPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("purchases.create");
  const { id } = await params;
  const { error } = await searchParams;
  const supplier = await prisma.supplier.findUnique({ where: { id: Number(id) } });
  if (!supplier) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">تعديل: {supplier.name}</h2>

      {error === "inuse" && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          لا يمكن حذف مورّد له أوامر شراء.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات المورّد</CardTitle>
        </CardHeader>
        <CardContent>
          <SupplierForm
            action={updateSupplier}
            submitLabel="حفظ"
            initial={{
              supplierId: supplier.id,
              name: supplier.name,
              phone: supplier.phone ?? "",
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">حذف المورّد</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={deleteSupplier}>
            <input type="hidden" name="supplierId" value={supplier.id} />
            <Button type="submit" variant="destructive">حذف نهائياً</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
