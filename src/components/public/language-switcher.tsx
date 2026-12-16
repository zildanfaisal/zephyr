"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";

export function LanguageSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  const t = useTranslations("Navigation");

  return (
    <nav aria-label={t("changeLanguage")} className="flex items-center gap-1">
      {(["id", "en"] as const satisfies readonly AppLocale[]).map((option) => (
        <Link
          aria-current={locale === option ? "page" : undefined}
          aria-label={`${t("changeLanguage")}: ${option.toUpperCase()}`}
          className={`rounded px-2 py-1 text-sm font-medium ${
            locale === option
              ? "bg-foreground text-background"
              : "text-muted hover:text-foreground"
          }`}
          href={pathname}
          key={option}
          locale={option}
        >
          {option.toUpperCase()}
        </Link>
      ))}
    </nav>
  );
}
