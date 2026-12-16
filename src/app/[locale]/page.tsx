import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { HomeSections } from "@/components/public/home-sections";
import { PublicHeader } from "@/components/public/public-header";
import { routing, type AppLocale } from "@/i18n/routing";
import { getPublicHomeData } from "@/lib/public-data";
import { getSiteUrl } from "@/lib/site-url";

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

function requireLocale(locale: string): AppLocale {
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  return locale;
}

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale: localeParam } = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteName = "Zephyr | Zildan";

  return {
    title: t("homeTitle"),
    description: t("description"),
    metadataBase: getSiteUrl(),
    alternates: {
      canonical: `/${locale}`,
      languages: { id: "/id", en: "/en" },
    },
    openGraph: {
      type: "website",
      locale: locale === "id" ? "id_ID" : "en_US",
      siteName,
      title: t("homeTitle"),
      description: t("description"),
      url: `/${locale}`,
    },
  };
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale: localeParam } = await params;
  const locale = requireLocale(localeParam);
  const data = await getPublicHomeData();

  return (
    <>
      <PublicHeader name={data.profile?.fullName ?? "Zildan"} />
      <main
        className="mx-auto max-w-[1040px] space-y-24 px-6 pb-20"
        id="main-content"
        tabIndex={-1}
      >
        <HomeSections data={data} locale={locale} />
      </main>
    </>
  );
}
