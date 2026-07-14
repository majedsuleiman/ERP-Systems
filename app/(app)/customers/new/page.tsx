import { requirePermission } from "@/lib/auth/session";
import { createCustomer } from "@/app/actions/customers";
import { CustomerForm } from "@/components/customers/customer-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewCustomerPage() {
  await requirePermission("sales.create");
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">إضافة عميل</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات العميل</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm
            action={createCustomer}
            submitLabel="إضافة العميل"
            initial={{ name: "", phone: "", email: "" }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
