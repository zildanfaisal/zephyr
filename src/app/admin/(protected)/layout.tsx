import type { ReactNode } from "react";
import Link from "next/link";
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
      <header className="flex flex-col gap-4 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-600">Panel Admin Zephyr</p>
          <p className="font-medium">{user.name ?? user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <nav aria-label="Navigasi admin" className="flex gap-4 text-sm">
            <Link className="text-slate-700 hover:underline" href="/admin">
              Dashboard
            </Link>
            <Link
              className="text-slate-700 hover:underline"
              href="/admin/technologies"
            >
              Technologies
            </Link>
            <Link
              className="text-slate-700 hover:underline"
              href="/admin/projects"
            >
              Projects
            </Link>
            <Link
              className="text-slate-700 hover:underline"
              href="/admin/experiences"
            >
              Experiences
            </Link>
            <Link
              className="text-slate-700 hover:underline"
              href="/admin/profile"
            >
              Profile
            </Link>
          </nav>
          <form action={logoutAction}>
            <button
              className="rounded-md border border-slate-500 px-3 py-2 text-sm"
              type="submit"
            >
              Keluar
            </button>
          </form>
        </div>
      </header>
      <main className="py-8" id="main-content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
