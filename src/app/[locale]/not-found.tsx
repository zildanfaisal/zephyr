import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function LocaleNotFound() {
  const t = await getTranslations("NotFound");

  return (
    <main
      className="mx-auto flex min-h-screen max-w-5xl items-center px-6 py-24"
      id="main-content"
      tabIndex={-1}
    >
      <section>
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          404
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          {t("title")}
        </h1>
        <p className="mt-4 max-w-[70ch] text-muted">{t("description")}</p>
        <Link
          className="mt-8 inline-flex rounded-md bg-accent px-4 py-2 font-medium text-accent-foreground"
          href="/"
        >
          {t("backHome")}
        </Link>
      </section>
    </main>
  );
}
