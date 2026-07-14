import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { InvoiceForm } from "@/components/sales/invoice-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function NewInvoicePage() {
  await requirePermission("sales.create");

  const [customers, products] = await Promise.all([
    prisma.customer.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, sellPrice: true, stock: true },
    }),
  ]);

  if (customers.length === 0 || products.length === 0) {
    return (
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <h2 className="text-2xl font-bold">فاتورة بيع جديدة</h2>
        <p className="text-muted-foreground">
          تحتاج إلى {customers.length === 0 ? "عميل واحد على الأقل" : ""}
          {customers.length === 0 && products.length === 0 ? " و" : ""}
          {products.length === 0 ? "صنف واحد على الأقل" : ""} قبل إنشاء فاتورة.
        </p>
        <div className="flex justify-center gap-2">
          {customers.length === 0 && (
            <Button nativeButton={false} render={<Link href="/customers/new" />}>إضافة عميل</Button>
          )}
          {products.length === 0 && (
            <Button variant="outline" nativeButton={false} render={<Link href="/inventory/new" />}>
              إضافة صنف
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">فاتورة بيع جديدة</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">تفاصيل الفاتورة</CardTitle>
        </CardHeader>
        <CardContent>
          <InvoiceForm customers={customers} products={products} />
        </CardContent>
      </Card>
    </div>
  );
}
