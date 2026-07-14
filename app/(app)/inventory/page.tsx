import Link from "next/link";
import { Plus, Tags, TriangleAlert } from "lucide-react";
import { requirePermission, getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function InventoryPage() {
  const session = await requirePermission("inventory.read");
  const canCreate = session.permissions.includes("inventory.create");

  const products = await prisma.product.findMany({
    orderBy: { id: "asc" },
    include: { category: true },
  });
  const lowStock = products.filter((p) => p.stock <= p.reorderLevel).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">المخزون</h2>
          <p className="text-muted-foreground">الأصناف وأرصدتها الحالية.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" nativeButton={false} render={<Link href="/inventory/categories" />}>
            <Tags className="h-4 w-4" />
            التصنيفات
          </Button>
          {canCreate && (
            <Button nativeButton={false} render={<Link href="/inventory/new" />}>
              <Plus className="h-4 w-4" />
              إضافة صنف
            </Button>
          )}
        </div>
      </div>

      {lowStock > 0 && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          {lowStock} صنف عند/تحت حد إعادة الطلب.
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">الأصناف ({products.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">الكود</th>
                  <th className="px-4 py-3 font-medium">الصنف</th>
                  <th className="px-4 py-3 font-medium">التصنيف</th>
                  <th className="px-4 py-3 font-medium">الرصيد</th>
                  <th className="px-4 py-3 font-medium">سعر البيع</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const low = p.stock <= p.reorderLevel;
                  return (
                    <tr key={p.id} className="border-b last:border-0 hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs" dir="ltr">{p.sku}</td>
                      <td className="px-4 py-3 font-medium">
                        {p.name}
                        {!p.isActive && (
                          <span className="ms-2 text-xs text-muted-foreground">(موقوف)</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {p.category?.name ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            low
                              ? "rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800"
                              : ""
                          }
                        >
                          {p.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3">{money(p.sellPrice)}</td>
                      <td className="px-4 py-3 text-left">
                        <Link
                          href={`/inventory/${p.id}`}
                          className="text-primary hover:underline"
                        >
                          تفاصيل
                        </Link>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      لا توجد أصناف بعد.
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
