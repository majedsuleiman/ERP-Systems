import Link from "next/link";
import { notFound } from "next/navigation";
import { TriangleAlert } from "lucide-react";
import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { updateProduct, deleteProduct } from "@/app/actions/inventory";
import { money, formatDate } from "@/lib/format";
import { ProductForm } from "@/components/inventory/product-form";
import { AdjustStockForm } from "@/components/inventory/adjust-stock-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const MOVEMENT_LABEL: Record<string, string> = {
  in: "إدخال",
  out: "إخراج",
  adjust: "تعديل",
};

export default async function ProductDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requirePermission("inventory.read");
  const { id } = await params;
  const { error } = await searchParams;
  const productId = Number(id);

  const [product, categories, movements] = await Promise.all([
    prisma.product.findUnique({ where: { id: productId }, include: { category: true } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.stockMovement.findMany({
      where: { productId },
      orderBy: { id: "desc" },
      take: 20,
    }),
  ]);
  if (!product) notFound();

  const canUpdate = session.permissions.includes("inventory.update");
  const canDelete = session.permissions.includes("inventory.delete");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">{product.name}</h2>
          <p className="text-muted-foreground">
            الرصيد الحالي: <span className="font-semibold text-foreground">{product.stock}</span>
            {product.stock <= product.reorderLevel && (
              <span className="ms-2 text-amber-700">(تحت حد الطلب)</span>
            )}
          </p>
        </div>
        <Button variant="outline" nativeButton={false} render={<Link href="/inventory" />}>
          رجوع
        </Button>
      </div>

      {error === "inuse" && (
        <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <TriangleAlert className="h-4 w-4 shrink-0" />
          لا يمكن حذف صنف مستخدم في فواتير أو مشتريات.
        </div>
      )}

      {canUpdate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">تعديل الرصيد يدوياً</CardTitle>
          </CardHeader>
          <CardContent>
            <AdjustStockForm productId={product.id} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات الصنف</CardTitle>
        </CardHeader>
        <CardContent>
          {canUpdate ? (
            <ProductForm
              mode="edit"
              action={updateProduct}
              categories={categories}
              initial={{
                productId: product.id,
                sku: product.sku,
                name: product.name,
                categoryId: product.categoryId,
                costPrice: product.costPrice,
                sellPrice: product.sellPrice,
                reorderLevel: product.reorderLevel,
                stock: product.stock,
                isActive: product.isActive,
              }}
            />
          ) : (
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <Info label="الكود" value={product.sku} />
              <Info label="التصنيف" value={product.category?.name ?? "—"} />
              <Info label="سعر التكلفة" value={money(product.costPrice)} />
              <Info label="سعر البيع" value={money(product.sellPrice)} />
            </dl>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">آخر حركات المخزون</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead className="border-b bg-muted/40 text-right text-muted-foreground">
                <tr>
                  <th className="px-4 py-2 font-medium">التاريخ</th>
                  <th className="px-4 py-2 font-medium">النوع</th>
                  <th className="px-4 py-2 font-medium">الكمية</th>
                  <th className="px-4 py-2 font-medium">ملاحظة</th>
                </tr>
              </thead>
              <tbody>
                {movements.map((m) => (
                  <tr key={m.id} className="border-b last:border-0">
                    <td className="px-4 py-2 text-muted-foreground">{formatDate(m.createdAt)}</td>
                    <td className="px-4 py-2">{MOVEMENT_LABEL[m.type] ?? m.type}</td>
                    <td className={`px-4 py-2 font-medium ${m.qty < 0 ? "text-destructive" : "text-primary"}`} dir="ltr">
                      {m.qty > 0 ? `+${m.qty}` : m.qty}
                    </td>
                    <td className="px-4 py-2 text-muted-foreground">{m.note ?? "—"}</td>
                  </tr>
                ))}
                {movements.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                      لا توجد حركات.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {canDelete && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-base text-destructive">حذف الصنف</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={deleteProduct}>
              <input type="hidden" name="productId" value={product.id} />
              <Button type="submit" variant="destructive">حذف نهائياً</Button>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </>
  );
}
