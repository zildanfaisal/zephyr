import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import type { getPublicHomeData } from "@/lib/public-data";

type HomeProject = Awaited<ReturnType<typeof getPublicHomeData>>["projects"][number];

export async function ProjectCard({
  locale,
  project,
}: {
  locale: AppLocale;
  project: HomeProject;
}) {
  const t = await getTranslations({ locale, namespace: "Home" });
  const title = locale === "id" ? project.titleIdn : project.titleEn;
  const summary = locale === "id" ? project.summaryIdn : project.summaryEn;
  const technologies = project.technologies.map(({ technology }) => technology);

  return (
    <Link
      className="group grid gap-5 rounded-xl border border-foreground/10 p-4 transition-colors hover:border-accent/60 sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] sm:items-center sm:gap-8 sm:p-6"
      href={`/projects/${project.slug}`}
    >
      {project.thumbnailUrl && (
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-foreground/5">
          <Image
            alt={title}
            className="object-cover transition-transform group-hover:scale-[1.02]"
            fill
            priority={project.isFeatured}
            sizes="(max-width: 640px) 100vw, 55vw"
            src={project.thumbnailUrl}
            unoptimized
          />
        </div>
      )}
      <div>
        {project.isFeatured && (
          <span className="text-xs font-semibold uppercase tracking-wide text-accent">
            {t("featured")}
          </span>
        )}
        <h3 className="mt-1 text-xl font-semibold tracking-tight group-hover:text-accent">
          {title}
        </h3>
        <p className="mt-3 max-w-[70ch] whitespace-pre-line text-muted">
          {summary}
        </p>
        {technologies.length > 0 && (
          <ul aria-label={t("technologyTitle")} className="mt-4 flex flex-wrap gap-2">
            {technologies.map((technology) => (
              <li
                className="rounded-full border border-foreground/15 px-2.5 py-1 text-xs text-muted"
                key={technology.id}
              >
                {technology.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Link>
  );
}
