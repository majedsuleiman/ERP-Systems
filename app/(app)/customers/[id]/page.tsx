import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateCustomer, deleteCustomer } from "@/app/actions/customers";
import { CustomerForm } from "@/components/customers/customer-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function EditCustomerPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await requirePermission("sales.create");
  const { id } = await params;
  const { error } = await searchParams;
  const customer = await prisma.customer.findUnique({ where: { id: Number(id) } });
  if (!customer) notFound();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">تعديل: {customer.name}</h2>

      {error === "inuse" && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          لا يمكن حذف عميل له فواتير.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات العميل</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm
            action={updateCustomer}
            submitLabel="حفظ"
            initial={{
              customerId: customer.id,
              name: customer.name,
              phone: customer.phone ?? "",
              email: customer.email ?? "",
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base text-destructive">حذف العميل</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={deleteCustomer}>
            <input type="hidden" name="customerId" value={customer.id} />
            <Button type="submit" variant="destructive">حذف نهائياً</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
