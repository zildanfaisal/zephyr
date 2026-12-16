import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions/logout";
import { requireAdmin } from "@/lib/auth-guard";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await requireAdmin();

  return (
    <div className="mx-auto min-h-full max-w-5xl px-6 py-8">
      <header className="flex items-center justify-between border-b border-slate-200 pb-4">
        <div>
          <p className="text-sm text-slate-600">Panel Admin Zephyr</p>
          <p className="font-medium">{user.name ?? user.email}</p>
        </div>
        <form action={logoutAction}>
          <button
            className="rounded-md border border-slate-300 px-3 py-2 text-sm"
            type="submit"
          >
            Keluar
          </button>
        </form>
      </header>
      <main className="py-8">{children}</main>
    </div>
  );
}
