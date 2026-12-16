import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "@/components/public/language-switcher";
import { ThemeSelector } from "@/components/public/theme-selector";

export async function PublicHeader({ name }: { name: string }) {
  const t = await getTranslations("Navigation");

  return (
    <header className="sticky top-0 z-20 border-b border-foreground/10 bg-background/95">
      <div className="mx-auto flex max-w-[1040px] flex-wrap items-center justify-between gap-4 px-6 py-3">
        <Link className="font-semibold tracking-tight" href="/">
          {name}
        </Link>
        <nav aria-label={t("main")} className="flex items-center gap-4 text-sm">
          <a
            className="font-medium hover:text-accent"
            href="#projects"
          >
            {t("projects")}
          </a>
          <a
            className="font-medium hover:text-accent"
            href="#about"
          >
            {t("about")}
          </a>
          <a
            className="font-medium hover:text-accent"
            href="#contact"
          >
            {t("contact")}
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <LanguageSwitcher />
          <ThemeSelector />
        </div>
      </div>
    </header>
  );
}
