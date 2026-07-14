import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ReportsPage() {
  await requirePermission("reports.read");

  const [products, topCustomerRows] = await Promise.all([
    prisma.product.findMany({
      orderBy: { stock: "asc" },
      select: { id: true, sku: true, name: true, stock: true, reorderLevel: true },
    }),
    prisma.salesInvoice.groupBy({
      by: ["customerId"],
      _sum: { total: true },
      orderBy: { _sum: { total: "desc" } },
      take: 5,
    }),
  ]);

  const lowStock = products.filter((p) => p.stock <= p.reorderLevel);

  let topCustomers: { name: string; total: number }[] = [];
  if (topCustomerRows.length > 0) {
    const customers = await prisma.customer.findMany({
      where: { id: { in: topCustomerRows.map((r) => r.customerId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(customers.map((c) => [c.id, c.name]));
    topCustomers = topCustomerRows.map((r) => ({
      name: nameById.get(r.customerId) ?? "—",
      total: r._sum.total ?? 0,
    }));
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">التقارير</h2>
        <p className="text-muted-foreground">ملخصات عن المخزون والعملاء.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">أصناف منخفضة المخزون ({lowStock.length})</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">الصنف</th>
                  <th className="px-4 py-2 font-medium">الرصيد</th>
                  <th className="px-4 py-2 font-medium">حد الطلب</th>
                </tr>
              </thead>
              <tbody>
                {lowStock.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="px-4 py-2 font-medium">{p.name}</td>
                    <td className="px-4 py-2 text-amber-700">{p.stock}</td>
                    <td className="px-4 py-2 text-muted-foreground">{p.reorderLevel}</td>
                  </tr>
                ))}
                {lowStock.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-6 text-center text-muted-foreground">
                      كل الأصناف فوق حد الطلب.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">أعلى العملاء (بالمبيعات)</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <table className="w-full text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">العميل</th>
                  <th className="px-4 py-2 font-medium">إجمالي المبيعات</th>
                </tr>
              </thead>
              <tbody>
                {topCustomers.map((c) => (
                  <tr key={c.name} className="border-b last:border-0">
                    <td className="px-4 py-2 font-medium">{c.name}</td>
                    <td className="px-4 py-2">{money(c.total)}</td>
                  </tr>
                ))}
                {topCustomers.length === 0 && (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center text-muted-foreground">
                      لا توجد مبيعات بعد.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
