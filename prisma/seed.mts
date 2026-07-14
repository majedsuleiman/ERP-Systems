import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../lib/generated/prisma/client";
import { PERMISSIONS, ROLES, ROLE_NAMES } from "../lib/auth/rbac";
import { hashPassword } from "../lib/auth/password";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

// Demo users — one per role. Passwords are intentionally simple for local
// testing; change them for any real deployment.
const USERS = [
  { name: "المدير العام", email: "admin@erp.local", role: "admin", password: "Admin@1234" },
  { name: "المحاسب", email: "accountant@erp.local", role: "accountant", password: "Account@1234" },
  { name: "أمين المخزن", email: "storekeeper@erp.local", role: "storekeeper", password: "Store@1234" },
  { name: "مندوب المبيعات", email: "sales@erp.local", role: "sales", password: "Sales@1234" },
] as const;

async function main() {
  // 1) Permissions
  for (const [key, description] of Object.entries(PERMISSIONS)) {
    await prisma.permission.upsert({
      where: { key },
      update: { description },
      create: { key, description },
    });
  }

  // 2) Roles + their permission links (reset each run to stay in sync)
  for (const roleName of ROLE_NAMES) {
    const def = ROLES[roleName];
    const role = await prisma.role.upsert({
      where: { name: roleName },
      update: { description: def.description },
      create: { name: roleName, description: def.description },
    });

    await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
    for (const key of def.permissions) {
      const perm = await prisma.permission.findUnique({ where: { key } });
      if (perm) {
        await prisma.rolePermission.create({
          data: { roleId: role.id, permissionId: perm.id },
        });
      }
    }
  }

  // 3) Users + their effective permissions (seeded from the role template)
  for (const u of USERS) {
    const role = await prisma.role.findUnique({ where: { name: u.role } });
    if (!role) throw new Error(`Role not found: ${u.role}`);
    const passwordHash = await hashPassword(u.password);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { name: u.name, roleId: role.id, passwordHash, isActive: true },
      create: { name: u.name, email: u.email, roleId: role.id, passwordHash },
    });

    // Reset the user's permissions to match their role template.
    await prisma.userPermission.deleteMany({ where: { userId: user.id } });
    for (const key of ROLES[u.role].permissions) {
      const perm = await prisma.permission.findUnique({ where: { key } });
      if (perm) {
        await prisma.userPermission.create({
          data: { userId: user.id, permissionId: perm.id },
        });
      }
    }
  }

  // 4) Sample master data for Inventory / Sales / Purchases
  const categories = ["إلكترونيات", "أدوات مكتبية", "مواد غذائية"];
  const categoryByName: Record<string, number> = {};
  for (const name of categories) {
    const c = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    categoryByName[name] = c.id;
  }

  const products = [
    { sku: "P-1001", name: "لابتوب Dell", category: "إلكترونيات", costPrice: 15000, sellPrice: 18000, stock: 12, reorderLevel: 5 },
    { sku: "P-1002", name: "ماوس لاسلكي", category: "إلكترونيات", costPrice: 150, sellPrice: 250, stock: 3, reorderLevel: 10 },
    { sku: "P-1003", name: "طابعة HP", category: "إلكترونيات", costPrice: 3000, sellPrice: 4200, stock: 7, reorderLevel: 4 },
    { sku: "P-2001", name: "ورق A4 (رزمة)", category: "أدوات مكتبية", costPrice: 40, sellPrice: 65, stock: 40, reorderLevel: 20 },
    { sku: "P-2002", name: "أقلام جاف (علبة)", category: "أدوات مكتبية", costPrice: 20, sellPrice: 35, stock: 8, reorderLevel: 15 },
  ];
  for (const p of products) {
    await prisma.product.upsert({
      where: { sku: p.sku },
      update: {},
      create: {
        sku: p.sku,
        name: p.name,
        categoryId: categoryByName[p.category],
        costPrice: p.costPrice,
        sellPrice: p.sellPrice,
        stock: p.stock,
        reorderLevel: p.reorderLevel,
      },
    });
  }

  const customers = [
    { name: "شركة النور", phone: "01000000001" },
    { name: "مؤسسة الأمل", phone: "01000000002" },
  ];
  for (const c of customers) {
    const exists = await prisma.customer.findFirst({ where: { name: c.name } });
    if (!exists) await prisma.customer.create({ data: c });
  }

  const suppliers = [
    { name: "المورد المتحد", phone: "01111111111" },
    { name: "تكنو سبلاي", phone: "01222222222" },
  ];
  for (const s of suppliers) {
    const exists = await prisma.supplier.findFirst({ where: { name: s.name } });
    if (!exists) await prisma.supplier.create({ data: s });
  }

  console.log("\n✅ Seed complete. Login accounts:\n");
  for (const u of USERS) {
    console.log(`  ${ROLES[u.role].label.padEnd(12)}  ${u.email.padEnd(24)}  ${u.password}`);
  }
  console.log("");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
