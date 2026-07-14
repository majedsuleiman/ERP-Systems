@AGENTS.md

# دور Claude في المشروع ده

إحنا بنبني نظام ERP على مراحل. التزم بالقواعد دي حرفياً:

## قواعد أساسية
1. **ابنِ مرحلة واحدة بس في المرة.** اللي مطلوب في المرحلة الحالية فقط — لا تستبق المراحل الجاية.
2. **اوقف بعد كل مرحلة.** لما تخلّص، اعمل ملخّص لـ:
   - إيه اللي اتعمل (ملفات + features).
   - إزاي أجرّبه بإيدي (خطوات واضحة).
   - أي حاجة محتاجة قرار مني.
   وبعدها استنّى موافقتي قبل ما تكمّل.
3. **لو محتاج تعدّل في حاجة موجودة، قوللي الأول** وليه — متغيّرش حاجة شغّالة من غير سبب.
4. **اسأل لو حاجة مش واضحة** بدل ما تفترض. الافتراضات الغلط بتكلّفنا وقت.

## جودة الكود
5. خلّي الكود **بسيط وواضح ومنظّم** — أسماء معبّرة، ملفات صغيرة، مفيش تكرار.
6. اتبع **نفس نمط** الكود الموجود (folder structure, naming, styling).
7. الأمان مش رفاهية: **متحطّش secrets في الكود**، اعمل validation على أي input (Zod)، واحمي أي route حسب الصلاحية.
8. أي تعديل على قاعدة البيانات يكون عن طريق **migration**، مش يدوي.

## بعد كل مرحلة
9. اعمل **seed data** بسيطة أقدر أجرّب بيها.
10. اكتب **اختبار سريع** أو على الأقل خطوات تجربة يدوية للـ flow الأساسي.
11. اقترح رسالة **commit** واضحة للمرحلة (مرحلة = commit).

---

# ملاحظات تقنية للمشروع (Tech notes)

- **Stack:** Next.js 16 (App Router) + TypeScript · Tailwind v4 + shadcn/ui (Radix base, RTL) · Prisma 7 + SQLite · (Auth.js في Phase 1) · Zod للـ validation.
- **RTL/عربي:** الواجهة عربية، `dir="rtl"` و `lang="ar"` في `app/layout.tsx`، خط Cairo.
- **Prisma 7:** الـ client بيتولّد في `lib/generated/prisma/` (مش من `@prisma/client` مباشرة). استورده من الـ singleton بس:
  ```ts
  import { prisma } from "@/lib/prisma";
  ```
  الإعدادات في `prisma.config.ts`، والـ `DATABASE_URL` في `.env` (متتعملّهاش commit).
- **Migrations:** `npx prisma migrate dev --name <اسم>`. متعدّلش الـ DB يدوي.
- **الهيكل:**
  - `app/` — الصفحات والـ routes.
  - `components/layout/` — القشرة (sidebar / header / app-shell) + `nav-items.ts`.
  - `components/ui/` — مكوّنات shadcn/ui.
  - `lib/` — `prisma.ts` (client singleton)، `utils.ts`.
  - `prisma/` — `schema.prisma` + `migrations/`.
- **Next.js 16 مهم:** فيه breaking changes عن اللي في التدريب — راجع `node_modules/next/dist/docs/` قبل ما تكتب كود Next جديد.
  - **middleware → `proxy.ts`**: الـ middleware اتسمّى `proxy` في Next 16. ملف واحد في الجذر، بيعمل optimistic checks بس (يقرأ الكوكي، من غير DB).
  - أي schema change لازم بعده **`npx prisma generate`** — أحياناً `migrate dev` مبيعملش regenerate للـ client فيفضل قديم.

- **Auth (Phase 1) — تنفيذ فعلي:** بدل NextAuth (توافقه مع Next 16 beta + Prisma 7 غير مضمون) استخدمنا حل قياسي:
  - `bcryptjs` للتشفير · `jose` لتوقيع JWT في كوكي `session` (httpOnly, sameSite=lax) · `zod` للتحقق.
  - `lib/auth/`: `rbac.ts` (مصدر الأدوار/الصلاحيات) · `jwt.ts` (encrypt/decrypt) · `password.ts` · `session.ts` (server-only: getSession/requireSession/requirePermission).
  - `app/actions/auth.ts`: `login`/`logout` (server actions). `proxy.ts` بيحمي كل الصفحات ويحوّل لـ `/login`.
  - الأدوار: 4 مستخدمين في الـ seed (`npm run db:seed` → `prisma/seed.mts`). كلمات المرور للتجربة المحلية بس.
  - **الأمان مزدوج:** الـ UI بيخفي حسب `permissions`، والسيرفر بيرفض عبر `requirePermission()` (مش الـ UI بس).
  - **صلاحيات لكل حساب:** جدول `UserPermission` هو الصلاحيات الفعلية للمستخدم. الدور مجرد **قالب** بيملى الصلاحيات وقت الإنشاء، والأدمن يقدر يعدّلها لكل حساب. شاشات: `/users`, `/users/new`, `/users/[id]` + `app/actions/users.ts` (create/update/delete). login بيقرأ من `user.permissions` مش `role.permissions`.

- **مكوّنات shadcn هنا Base UI مش Radix:** `components/ui/button.tsx` من `@base-ui/react`. مفيش `asChild` — استخدم `render={<Link/>}`، ومع الروابط زوّد `nativeButton={false}`.
- **Tailwind v4 gotcha:** `translate-x-full` مبيشتغلش صح للـ off-canvas هنا (CSS var). للـ drawer استخدم toggle بـ `hidden` / `flex` مش transform. القشرة responsive: سايدبار ثابت على md+، و drawer بـ hamburger على الموبايل (`components/layout/app-shell.tsx`).

راجع **ERP-BUILD-GUIDE.md** لتفاصيل المراحل والـ data model الكامل.
