import Link from "next/link";
import { Plus } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function CustomersPage() {
  const session = await requirePermission("sales.read");
  const canCreate = session.permissions.includes("sales.create");

  const customers = await prisma.customer.findMany({
    orderBy: { id: "asc" },
    include: { _count: { select: { invoices: true } } },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">العملاء</h2>
          <p className="text-muted-foreground">بيانات العملاء وأرصدتهم.</p>
        </div>
        {canCreate && (
          <Button nativeButton={false} render={<Link href="/customers/new" />}>
            <Plus className="h-4 w-4" />
            إضافة عميل
          </Button>
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">العملاء ({customers.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">الاسم</th>
                  <th className="px-4 py-3 font-medium">الهاتف</th>
                  <th className="px-4 py-3 font-medium">عدد الفواتير</th>
                  <th className="px-4 py-3 font-medium">الرصيد</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3 font-medium">{c.name}</td>
                    <td className="px-4 py-3 text-muted-foreground" dir="ltr">{c.phone ?? "—"}</td>
                    <td className="px-4 py-3">{c._count.invoices}</td>
                    <td className="px-4 py-3">{money(c.balance)}</td>
                    <td className="px-4 py-3 text-left">
                      <Link href={`/customers/${c.id}`} className="text-primary hover:underline">
                        تعديل
                      </Link>
                    </td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      لا يوجد عملاء بعد.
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
