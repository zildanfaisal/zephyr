"use client";

import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

export function ThemeSelector() {
  const { setTheme, theme } = useTheme();
  const t = useTranslations("Theme");

  return (
    <select
      aria-label={t("button")}
      className="rounded-md border border-foreground/20 bg-background px-2 py-1.5 text-sm text-foreground"
      onChange={(event) => setTheme(event.target.value)}
      value={theme ?? "system"}
    >
      <option value="system">{t("system")}</option>
      <option value="light">{t("light")}</option>
      <option value="dark">{t("dark")}</option>
    </select>
  );
}
