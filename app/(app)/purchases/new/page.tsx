import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { OrderForm } from "@/components/purchases/order-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function NewOrderPage() {
  await requirePermission("purchases.create");

  const [suppliers, products] = await Promise.all([
    prisma.supplier.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true, costPrice: true },
    }),
  ]);

  if (suppliers.length === 0 || products.length === 0) {
    return (
      <div className="mx-auto max-w-xl space-y-4 text-center">
        <h2 className="text-2xl font-bold">أمر شراء جديد</h2>
        <p className="text-muted-foreground">
          تحتاج إلى مورّد وصنف واحد على الأقل قبل إنشاء أمر شراء.
        </p>
        <div className="flex justify-center gap-2">
          {suppliers.length === 0 && (
            <Button nativeButton={false} render={<Link href="/suppliers/new" />}>إضافة مورّد</Button>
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
      <h2 className="text-2xl font-bold tracking-tight">أمر شراء جديد</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">تفاصيل الأمر</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderForm suppliers={suppliers} products={products} />
        </CardContent>
      </Card>
    </div>
  );
}
