import Link from "next/link";
import { Plus, Users } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function SalesPage() {
  const session = await requirePermission("sales.read");
  const canCreate = session.permissions.includes("sales.create");

  const invoices = await prisma.salesInvoice.findMany({
    orderBy: { id: "desc" },
    include: { customer: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">المبيعات</h2>
          <p className="text-muted-foreground">فواتير البيع.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/customers" />}>
            <Users className="h-4 w-4" />
            العملاء
          </Button>
          {canCreate && (
            <Button nativeButton={false} render={<Link href="/sales/new" />}>
              <Plus className="h-4 w-4" />
              فاتورة جديدة
            </Button>
          )}
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">الفواتير ({invoices.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">رقم الفاتورة</th>
                  <th className="px-4 py-3 font-medium">العميل</th>
                  <th className="px-4 py-3 font-medium">التاريخ</th>
                  <th className="px-4 py-3 font-medium">الإجمالي</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((inv) => (
                  <tr key={inv.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-mono text-xs" dir="ltr">{inv.number}</td>
                    <td className="px-4 py-3 font-medium">{inv.customer.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(inv.date)}</td>
                    <td className="px-4 py-3 font-medium">{money(inv.total)}</td>
                    <td className="px-4 py-3 text-left">
                      <Link href={`/sales/${inv.id}`} className="text-primary hover:underline">
                        عرض
                      </Link>
                    </td>
                  </tr>
                ))}
                {invoices.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      لا توجد فواتير بعد.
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
