import { LoginForm } from "@/components/auth/login-form";

// Demo accounts shown on the login screen for easy testing.
const DEMO = [
  { role: "مدير النظام", email: "admin@erp.local", password: "Admin@1234" },
  { role: "محاسب", email: "accountant@erp.local", password: "Account@1234" },
  { role: "أمين مخزن", email: "storekeeper@erp.local", password: "Store@1234" },
  { role: "مندوب مبيعات", email: "sales@erp.local", password: "Sales@1234" },
];

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-accent to-background p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground">
            ERP
          </div>
          <h1 className="text-xl font-bold">نظام ERP</h1>
          <p className="text-sm text-muted-foreground">سجّل دخولك للمتابعة</p>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <LoginForm />
        </div>

        <details className="rounded-lg border bg-card/60 p-3 text-xs text-muted-foreground">
          <summary className="cursor-pointer font-medium text-foreground">
            حسابات تجريبية (للاختبار)
          </summary>
          <ul className="mt-2 space-y-1">
            {DEMO.map((d) => (
              <li key={d.email} className="flex justify-between gap-2">
                <span>{d.role}</span>
                <span dir="ltr" className="font-mono">
                  {d.email} · {d.password}
                </span>
              </li>
            ))}
          </ul>
        </details>
      </div>
    </div>
  );
}
