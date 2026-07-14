import Link from "next/link";
import { ShoppingCart, Truck, Package, FileText, TriangleAlert } from "lucide-react";
import { getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function monthStart(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ denied?: string }>;
}) {
  const session = await getSession();
  if (!session) return null;
  const { denied } = await searchParams;
  const perms = session.permissions;

  const since = monthStart();

  // Gather only the data this user is allowed to see.
  const [salesAgg, purchaseAgg, products, topRows] = await Promise.all([
    perms.includes("sales.read")
      ? prisma.salesInvoice.aggregate({ _sum: { total: true }, _count: true, where: { date: { gte: since } } })
      : null,
    perms.includes("purchases.read")
      ? prisma.purchaseOrder.aggregate({ _sum: { total: true }, where: { date: { gte: since } } })
      : null,
    perms.includes("inventory.read")
      ? prisma.product.findMany({ select: { id: true, name: true, stock: true, reorderLevel: true } })
      : null,
    perms.includes("sales.read")
      ? prisma.salesItem.groupBy({ by: ["productId"], _sum: { qty: true }, orderBy: { _sum: { qty: "desc" } }, take: 5 })
      : null,
  ]);

  const lowStock = products?.filter((p) => p.stock <= p.reorderLevel) ?? [];

  // Resolve names for the best-selling products.
  let topProducts: { name: string; qty: number }[] = [];
  if (topRows && topRows.length > 0) {
    const names = await prisma.product.findMany({
      where: { id: { in: topRows.map((r) => r.productId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(names.map((n) => [n.id, n.name]));
    topProducts = topRows.map((r) => ({
      name: nameById.get(r.productId) ?? "—",
      qty: r._sum.qty ?? 0,
    }));
  }

  return (
    <div className="space-y-6">
      {denied && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          ليس لديك صلاحية الوصول لهذه الصفحة ({denied}).
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold tracking-tight">أهلاً، {session.name} 👋</h2>
        <p className="text-muted-foreground">نظرة عامة على أداء هذا الشهر.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {salesAgg && (
          <Kpi label="مبيعات الشهر" value={money(salesAgg._sum.total ?? 0)} icon={ShoppingCart} />
        )}
        {salesAgg && (
          <Kpi label="عدد الفواتير" value={String(salesAgg._count)} icon={FileText} />
        )}
        {purchaseAgg && (
          <Kpi label="مشتريات الشهر" value={money(purchaseAgg._sum.total ?? 0)} icon={Truck} />
        )}
        {products && (
          <Kpi label="أصناف تحت حد الطلب" value={String(lowStock.length)} icon={Package} />
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {topProducts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">أعلى الأصناف مبيعاً</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm">
                {topProducts.map((p) => (
                  <li key={p.name} className="flex justify-between">
                    <span>{p.name}</span>
                    <span className="font-medium">{p.qty}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {products && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">أصناف منخفضة المخزون</CardTitle>
            </CardHeader>
            <CardContent>
              {lowStock.length === 0 ? (
                <p className="text-sm text-muted-foreground">لا توجد أصناف تحت حد الطلب.</p>
              ) : (
                <ul className="space-y-2 text-sm">
                  {lowStock.slice(0, 6).map((p) => (
                    <li key={p.id} className="flex justify-between">
                      <Link href={`/inventory/${p.id}`} className="hover:underline">{p.name}</Link>
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                        {p.stock} / {p.reorderLevel}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

function Kpi({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: typeof ShoppingCart;
}) {
  return (
    <Card>
      <CardContent className="flex items-center justify-between p-5">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold">{value}</p>
        </div>
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent text-accent-foreground">
          <Icon className="h-5 w-5" />
        </div>
      </CardContent>
    </Card>
  );
}
