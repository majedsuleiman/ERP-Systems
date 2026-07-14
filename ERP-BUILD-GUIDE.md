# 🏗️ دليل بناء نظام ERP — المراجع والمراحل

نظام ERP بيتبني **على مراحل**. كل مرحلة لوحدها، تُبنى وتُختبر وتُعتمد قبل اللي بعدها.
**متقفزش مراحل** ومتبنيش حاجة برّه نطاق المرحلة الحالية.

## ترتيب المراحل
```
Phase 0  التأسيس (Setup)              ← ✅ تم
Phase 1  Auth — تسجيل الدخول
Phase 2  Roles & Permissions — الصلاحيات
Phase 3  Inventory — المخزون
Phase 4  Sales — المبيعات
Phase 5  Purchases — المشتريات
Phase 6  Dashboard & Reports
Phase 7  تحسينات + لمسات AI (اختياري)
```

## متتبّع التقدّم (Progress)
- [x] **Phase 0 — التأسيس:** Scaffold + Prisma/SQLite + layout/sidebar/header + home.
- [x] **Phase 1 — Auth:** جدول User + تسجيل دخول/خروج (jose + bcrypt) + حماية الصفحات (proxy.ts) + seed.
- [x] **Phase 2 — Roles & Permissions:** Role/Permission/RolePermission/UserPermission + 4 أدوار + `can()` + إخفاء بالـ UI ورفض بالسيرفر + شاشات إدارة مستخدمين كاملة (/users).
- [x] **Phase 3 — Inventory:** Category/Product/StockMovement + CRUD أصناف + تصنيفات + تعديل رصيد يدوي (حركة) + تنبيه حد الطلب.
- [x] **Phase 4 — Sales:** Customer/SalesInvoice/SalesItem + فاتورة بيع تخصم المخزون وتعمل StockMovement(out) في transaction + منع البيع تحت الرصيد + CRUD عملاء.
- [x] **Phase 5 — Purchases:** Supplier/PurchaseOrder/PurchaseItem + أمر شراء يزوّد المخزون StockMovement(in) في transaction + تحديث التكلفة + CRUD موردين.
- [x] **Phase 6 — Dashboard & Reports:** KPIs حقيقية (مبيعات/مشتريات الشهر، عدد الفواتير، أصناف تحت الحد، أعلى الأصناف) + تقارير (أصناف منخفضة، أعلى العملاء).
- [ ] Phase 7 — AI (اختياري)

---

## 🧱 الـ Tech Stack
| الطبقة | التقنية |
|--------|---------|
| Framework | Next.js 16 (App Router) + TypeScript |
| التنسيق | Tailwind v4 + shadcn/ui (RTL) |
| قاعدة البيانات | SQLite (نقدر نحوّل لـ PostgreSQL بعدين) |
| ORM | Prisma 7 |
| الدخول | Auth.js (NextAuth) — Phase 1 |
| Validation | Zod |

---

## 🗂️ الـ Data Model الكامل (بنبنيه جدول جدول مع كل مرحلة)

```
# Phase 1–2 (Auth + RBAC)
User        (id, name, email, password_hash, role_id, is_active, created_at)
Role        (id, name, description)                     ← admin / accountant / storekeeper / sales
Permission  (id, key, description)                      ← "sales.create", "inventory.read"
RolePermission (role_id, permission_id)

# Phase 3 (Inventory)
Category    (id, name)
Product     (id, sku, name, category_id, cost_price, sell_price, stock, reorder_level, is_active)
StockMovement (id, product_id, type, qty, ref_type, ref_id, note, created_at)  ← in/out/adjust

# Phase 4 (Sales)
Customer    (id, name, phone, email, balance)
SalesInvoice (id, number, customer_id, user_id, date, status, subtotal, discount, total)
SalesItem   (id, invoice_id, product_id, qty, unit_price, line_total)

# Phase 5 (Purchases)
Supplier    (id, name, phone, balance)
PurchaseOrder (id, number, supplier_id, user_id, date, status, total)
PurchaseItem (id, po_id, product_id, qty, unit_cost, line_total)
```

**العلاقة المحورية:** أي `SalesItem` بتقلّل `Product.stock` وتعمل `StockMovement` (out).
أي `PurchaseItem` بتزوّده وتعمل `StockMovement` (in). ده قلب الـ ERP.

---

## 🚀 تفاصيل المراحل

### Phase 0 — التأسيس ✅
مشروع شغّال + قاعدة بيانات متوصّلة + layout/sidebar/header + صفحة رئيسية. من غير أي feature.
**تم.**

### Phase 1 — Auth (تسجيل الدخول)
- جدول `User` + Auth.js (credentials: email + password مع hashing).
- صفحة `/login`، logout، session، وحماية الصفحات الداخلية.
- Seed: مستخدم admin واحد.
- **مش دلوقتي:** الأدوار/الصلاحيات، أي شاشة مخزون/مبيعات.
- **DoD:** دخول بالـ admin يوصّل للداشبورد؛ غير المسجّل يترمي على `/login`؛ الخروج يشتغل.

### Phase 2 — Roles & Permissions (RBAC)
- جداول `Role`, `Permission`, `RolePermission` + ربط `User.role_id`.
- 4 أدوار (admin/accountant/storekeeper/sales) + صلاحيات `module.action`.
- helper `can(user, "sales.create")` في الـ UI (إخفاء) والـ API (رفض).
- شاشة admin لإدارة المستخدمين والأدوار + seed.
- **DoD:** دور sales مبيشوفش شاشات الحسابات؛ الـ API بيرفض أي action مش من حقه.

### Phase 3 — Inventory (المخزون)
- جداول `Category`, `Product`, `StockMovement`.
- CRUD أصناف محمي بـ `inventory.*`، عرض الرصيد، تعديل يدوي يعمل `StockMovement (adjust)`.
- تنبيه لو الرصيد < `reorder_level` + seed.
- **DoD:** إضافة صنف يظهر برصيده؛ تعديل الرصيد بيتسجّل حركة؛ الأصناف تحت الحد بتتميّز.

### Phase 4 — Sales (المبيعات)
- جداول `Customer`, `SalesInvoice`, `SalesItem`.
- شاشة فاتورة بيع محميّة بـ `sales.*`. عند الحفظ: إجمالي + **خصم من `Product.stock`** + `StockMovement (out)` في **transaction واحدة**.
- منع البيع لو الرصيد مش كافي + قايمة/عرض فواتير + CRUD عملاء.
- **DoD:** فاتورة بيع بتنقص المخزون فوراً وتسجّل حركة؛ ممنوع بيع أكتر من الرصيد.

### Phase 5 — Purchases (المشتريات)
- جداول `Supplier`, `PurchaseOrder`, `PurchaseItem`.
- شاشة أمر شراء محميّة بـ `purchases.*`. عند الاستلام: **زيادة `Product.stock`** + `StockMovement (in)` في transaction.
- تحديث `cost_price` (اختياري) + قايمة أوامر + CRUD موردين.
- **DoD:** أمر شراء مستلَم بيزوّد المخزون ويسجّل حركة.

### Phase 6 — Dashboard & Reports
- KPIs: مبيعات الشهر، عدد الفواتير، أصناف تحت الحد، أعلى الأصناف مبيعاً.
- رسم بياني للمبيعات + تقرير أصناف منخفضة + أعلى العملاء، محترم للصلاحيات.
- **DoD:** الأرقام بتتغيّر صح بعد بيع/شراء.

### Phase 7 — تحسينات + AI (اختياري)
كل إضافة = phase مستقلة: مساعد عربي (function calling)، توقّع نفاد مخزون، OCR للفواتير، تقارير بالكلام، طباعة PDF، مرتجعات، multi-currency/warehouse.

---

## ✅ تذكير
**مرحلة → تجربة → موافقة → المرحلة اللي بعدها.** بعد كل مرحلة شغّالة: **commit**.
لو الكود اتشعبط، قف ونضّف قبل ما تكمّل.
