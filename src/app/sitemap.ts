import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { routing } from "@/i18n/routing";
import { prisma } from "@/lib/db";
import { getSiteUrl } from "@/lib/site-url";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();

  const siteUrl = getSiteUrl();
  const projects = await prisma.project.findMany({
    where: { isPublished: true },
    select: { slug: true, updatedAt: true },
    orderBy: { slug: "asc" },
  });
  const baseUrl = siteUrl.toString();

  return projects.flatMap(({ slug, updatedAt }) => {
    const localizedUrls = {
      id: new URL(`/id/projects/${encodeURIComponent(slug)}`, baseUrl).toString(),
      en: new URL(`/en/projects/${encodeURIComponent(slug)}`, baseUrl).toString(),
    };

    return routing.locales.map((locale) => ({
      url: localizedUrls[locale],
      lastModified: updatedAt,
      alternates: { languages: localizedUrls },
    }));
  });
}
