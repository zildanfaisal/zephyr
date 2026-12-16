import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await auth();

  if (session?.user?.id) {
    redirect("/admin");
  }

  return (
    <main
      className="mx-auto flex min-h-full max-w-md items-center px-6 py-16"
      id="main-content"
      tabIndex={-1}
    >
      <section className="w-full rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-semibold tracking-tight">Masuk Admin</h1>
        <p className="mt-2 text-sm text-slate-600">
          Masuk untuk mengelola konten Zephyr.
        </p>
        <LoginForm />
      </section>
    </main>
  );
}
