import Link from "next/link";
import { Plus, Truck } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function PurchasesPage() {
  const session = await requirePermission("purchases.read");
  const canCreate = session.permissions.includes("purchases.create");

  const orders = await prisma.purchaseOrder.findMany({
    orderBy: { id: "desc" },
    include: { supplier: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">المشتريات</h2>
          <p className="text-muted-foreground">أوامر الشراء.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/suppliers" />}>
            <Truck className="h-4 w-4" />
            الموردون
          </Button>
          {canCreate && (
            <Button nativeButton={false} render={<Link href="/purchases/new" />}>
              <Plus className="h-4 w-4" />
              أمر شراء جديد
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">أوامر الشراء ({orders.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">رقم الأمر</th>
                  <th className="px-4 py-3 font-medium">المورّد</th>
                  <th className="px-4 py-3 font-medium">التاريخ</th>
                  <th className="px-4 py-3 font-medium">الإجمالي</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs" dir="ltr">{o.number}</td>
                    <td className="px-4 py-3 font-medium">{o.supplier.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(o.date)}</td>
                    <td className="px-4 py-3 font-medium">{money(o.total)}</td>
                    <td className="px-4 py-3 text-left">
                      <Link href={`/purchases/${o.id}`} className="text-primary hover:underline">
                        عرض
                      </Link>
                    </td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      لا توجد أوامر شراء بعد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
