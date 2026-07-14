import Link from "next/link";
import { requirePermission, getSession } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { CategoryForm } from "@/components/inventory/category-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default async function CategoriesPage() {
  await requirePermission("inventory.read");
  const session = await getSession();
  const canCreate = session?.permissions.includes("inventory.create");

  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">تصنيفات المخزون</h2>
        <Button variant="outline" nativeButton={false} render={<Link href="/inventory" />}>
          رجوع
        </Button>
      </div>

      {canCreate && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">إضافة تصنيف</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryForm />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">التصنيفات ({categories.length})</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <ul className="divide-y">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="font-medium">{c.name}</span>
                <span className="text-muted-foreground">{c._count.products} صنف</span>
              </li>
            ))}
            {categories.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-muted-foreground">
                لا توجد تصنيفات.
              </li>
            )}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
