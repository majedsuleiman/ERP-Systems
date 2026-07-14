import { requirePermission } from "@/lib/auth/session";
import { createSupplier } from "@/app/actions/suppliers";
import { SupplierForm } from "@/components/suppliers/supplier-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewSupplierPage() {
  await requirePermission("purchases.create");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">إضافة مورّد</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات المورّد</CardTitle>
        </CardHeader>
        <CardContent>
          <SupplierForm
            action={createSupplier}
            submitLabel="إضافة المورّد"
            initial={{ name: "", phone: "" }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
