import { requireAdmin } from "@/lib/auth-guard";

export default async function AdminHomePage() {
  await requireAdmin();

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-2 text-slate-600">
        Login admin berhasil. Pengelolaan konten akan ditambahkan pada fase
        berikutnya.
      </p>
    </section>
  );
}
