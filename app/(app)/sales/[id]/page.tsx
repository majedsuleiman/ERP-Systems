import Link from "next/link";
import { notFound } from "next/navigation";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { money, formatDate } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function InvoiceViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePermission("sales.read");
  const { id } = await params;
  const invoice = await prisma.salesInvoice.findUnique({
    where: { id: Number(id) },
    include: { customer: true, items: { include: { product: true } } },
  });
  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" dir="ltr">{invoice.number}</h2>
          <p className="text-muted-foreground">
            {invoice.customer.name} · {formatDate(invoice.date)}
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/sales" />}>
          رجوع
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">الأصناف</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">الصنف</th>
                  <th className="px-4 py-2 font-medium">الكمية</th>
                  <th className="px-4 py-2 font-medium">سعر الوحدة</th>
                  <th className="px-4 py-2 font-medium">الإجمالي</th>
                </tr>
              </thead>
              <tbody>
                {invoice.items.map((it) => (
                  <tr key={it.id} className="border-b last:border-0">
                    <td className="px-4 py-2 font-medium">{it.product.name}</td>
                    <td className="px-4 py-2" dir="ltr">{it.qty}</td>
                    <td className="px-4 py-2">{money(it.unitPrice)}</td>
                    <td className="px-4 py-2">{money(it.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-col items-end gap-1 text-sm">
        <Row label="الإجمالي الفرعي" value={money(invoice.subtotal)} />
        <Row label="الخصم" value={money(invoice.discount)} />
        <div className="flex w-full max-w-xs items-center justify-between border-t pt-2 text-base font-bold">
          <span>الإجمالي</span>
          <span>{money(invoice.total)}</span>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full max-w-xs items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
