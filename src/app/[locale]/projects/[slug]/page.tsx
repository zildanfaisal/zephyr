import type { Metadata } from "next";
import Image from "next/image";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing, type AppLocale } from "@/i18n/routing";
import { getPublishedProject, getPublicProfile } from "@/lib/public-data";
import { getSiteUrl } from "@/lib/site-url";
import { PublicHeader } from "@/components/public/public-header";

type ProjectPageProps = {
  params: Promise<{ locale: string; slug: string }>;
};

function requireLocale(locale: string): AppLocale {
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  return locale;
}

function localizeProject(project: NonNullable<Awaited<ReturnType<typeof getPublishedProject>>>, locale: AppLocale) {
  return {
    title: locale === "id" ? project.titleIdn : project.titleEn,
    summary: locale === "id" ? project.summaryIdn : project.summaryEn,
    description:
      locale === "id" ? project.descriptionIdn : project.descriptionEn,
    role: locale === "id" ? project.roleIdn : project.roleEn,
  };
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;
  const locale = requireLocale(localeParam);
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const project = await getPublishedProject(slug);

  if (!project) {
    return {
      title: t("notFoundTitle"),
      description: t("projectDescription"),
      metadataBase: getSiteUrl(),
    };
  }

  const content = localizeProject(project, locale);
  const siteUrl = getSiteUrl();
  const projectPath = `/${locale}/projects/${encodeURIComponent(project.slug)}`;
  const image = project.thumbnailUrl ?? project.images[0]?.imageUrl;

  return {
    title: content.title,
    description: content.summary,
    metadataBase: siteUrl,
    alternates: {
      canonical: projectPath,
      languages: {
        id: `/id/projects/${encodeURIComponent(project.slug)}`,
        en: `/en/projects/${encodeURIComponent(project.slug)}`,
      },
    },
    openGraph: {
      type: "article",
      locale: locale === "id" ? "id_ID" : "en_US",
      siteName: "Zephyr | Zildan",
      title: content.title,
      description: content.summary,
      url: projectPath,
      ...(image
        ? { images: [{ url: new URL(image, siteUrl).toString(), alt: content.title }] }
        : {}),
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale: localeParam, slug } = await params;
  const locale = requireLocale(localeParam);
  const [project, profile] = await Promise.all([
    getPublishedProject(slug),
    getPublicProfile(),
  ]);
  if (!project) {
    notFound();
  }

  const isIndonesian = locale === "id";
  const content = localizeProject(project, locale);
  const t = await getTranslations({ locale, namespace: "Project" });
  const technologies = project.technologies
    .map(({ technology }) => technology)
    .sort(
      (left, right) =>
        left.sortOrder - right.sortOrder || left.name.localeCompare(right.name),
    );

  return (
    <>
      <PublicHeader name={profile?.fullName ?? "Zildan"} />
      <main
        className="mx-auto max-w-[1040px] px-6 pb-20 pt-10"
        id="main-content"
        tabIndex={-1}
      >
        <Link
          className="text-sm font-medium text-accent hover:underline"
          href="/"
        >
          ← {t("backToProjects")}
        </Link>
        <article className="mt-8">
          <h1 className="max-w-[24ch] text-4xl font-semibold tracking-tight sm:text-5xl">
            {content.title}
          </h1>
          <p className="mt-5 max-w-[70ch] text-lg leading-8 text-muted">
            {content.summary}
          </p>

          {project.thumbnailUrl && (
            <Image
              alt={content.title}
              className="mt-10 max-h-[42rem] w-full rounded-xl object-contain"
              height={900}
              priority
              src={project.thumbnailUrl}
              unoptimized
              width={1440}
            />
          )}

          <div className="mt-10 grid gap-10 md:grid-cols-[minmax(0,1fr)_16rem]">
            <div className="max-w-[70ch]">
              <p className="whitespace-pre-line text-base leading-8">
                {content.description}
              </p>
            </div>
            <aside className="space-y-7">
              {content.role && (
                <div>
                  <h2 className="text-sm font-semibold text-muted">{t("role")}</h2>
                  <p className="mt-2">{content.role}</p>
                </div>
              )}
              {technologies.length > 0 && (
                <div>
                  <h2 className="text-sm font-semibold text-muted">
                    {t("technologies")}
                  </h2>
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {technologies.map((technology) => (
                      <li
                        className="rounded-full border border-foreground/15 px-2.5 py-1 text-sm"
                        key={technology.id}
                      >
                        {technology.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {(project.demoUrl || project.repoUrl) && (
                <div className="flex flex-col items-start gap-3">
                  {project.demoUrl && (
                    <a
                      className="font-medium text-accent hover:underline"
                      href={project.demoUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t("demo")}
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      className="font-medium text-accent hover:underline"
                      href={project.repoUrl}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {t("repository")}
                    </a>
                  )}
                </div>
              )}
            </aside>
          </div>

          {project.images.length > 0 && (
            <section aria-labelledby="project-gallery-title" className="mt-16">
              <h2
                className="text-2xl font-semibold tracking-tight"
                id="project-gallery-title"
              >
                {t("gallery")}
              </h2>
              <div className="mt-6 space-y-8">
                {project.images.map((image, index) => {
                  const caption = isIndonesian
                    ? image.captionIdn
                    : image.captionEn;
                  return (
                    <figure key={image.id}>
                      <Image
                        alt={caption || `${t("imageAlt")} ${index + 1}: ${content.title}`}
                        className="h-auto max-h-[48rem] w-full rounded-xl object-contain"
                        height={1000}
                        sizes="(max-width: 1040px) 100vw, 1040px"
                        src={image.imageUrl}
                        unoptimized
                        width={1600}
                      />
                      {caption && (
                        <figcaption className="mt-3 text-center text-sm text-muted">
                          {caption}
                        </figcaption>
                      )}
                    </figure>
                  );
                })}
              </div>
            </section>
          )}
        </article>
      </main>
    </>
  );
}
