import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh max-w-md items-center justify-center px-4">
          <p className="text-sm text-muted">Carregando…</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
