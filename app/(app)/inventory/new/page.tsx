import { requirePermission } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { createProduct } from "@/app/actions/inventory";
import { ProductForm } from "@/components/inventory/product-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function NewProductPage() {
  await requirePermission("inventory.create");
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold tracking-tight">إضافة صنف جديد</h2>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">بيانات الصنف</CardTitle>
        </CardHeader>
        <CardContent>
          <ProductForm
            mode="create"
            action={createProduct}
            categories={categories}
            initial={{
              sku: "",
              name: "",
              categoryId: null,
              costPrice: 0,
              sellPrice: 0,
              reorderLevel: 0,
              stock: 0,
              isActive: true,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
