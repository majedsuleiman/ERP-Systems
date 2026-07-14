import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function SuppliersPage() {
  const session = await requirePermission("purchases.read");
  const canCreate = session.permissions.includes("purchases.create");

  const suppliers = await prisma.supplier.findMany({
    orderBy: { id: "asc" },
    include: { _count: { select: { orders: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">الموردون</h2>
          <p className="text-muted-foreground">بيانات الموردين وأرصدتهم.</p>
        </div>
        {canCreate && (
          <Button nativeButton={false} render={<Link href="/suppliers/new" />}>
            <Plus className="h-4 w-4" />
            إضافة مورّد
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">الموردون ({suppliers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">الاسم</th>
                  <th className="px-4 py-3 font-medium">الهاتف</th>
                  <th className="px-4 py-3 font-medium">عدد الأوامر</th>
                  <th className="px-4 py-3 font-medium">الرصيد</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{s.name}</td>
                    <td className="px-4 py-3 text-muted-foreground" dir="ltr">{s.phone ?? "—"}</td>
                    <td className="px-4 py-3">{s._count.orders}</td>
                    <td className="px-4 py-3">{money(s.balance)}</td>
                    <td className="px-4 py-3 text-left">
                      <Link href={`/suppliers/${s.id}`} className="text-primary hover:underline">
                        تعديل
                      </Link>
                    </td>
                  </tr>
                ))}
                {suppliers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      لا يوجد موردون بعد.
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
