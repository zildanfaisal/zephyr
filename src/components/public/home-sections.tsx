import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import type { getPublicHomeData } from "@/lib/public-data";
import { ProjectCard } from "@/components/public/project-card";

type HomeData = Awaited<ReturnType<typeof getPublicHomeData>>;

const categories = ["FRONTEND", "BACKEND", "DATABASE", "TOOLS"] as const;

function formatExperienceDate(date: Date, locale: AppLocale) {
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export async function HomeSections({
  data,
  locale,
}: {
  data: HomeData;
  locale: AppLocale;
}) {
  const t = await getTranslations({ locale, namespace: "Home" });
  const isIndonesian = locale === "id";
  const whatsappNumber = data.profile?.whatsapp?.replace(/\D/g, "");
  const groupedTechnologies = categories
    .map((category) => ({
      category,
      technologies: data.technologies.filter(
        (technology) => technology.category === category,
      ),
    }))
    .filter(({ technologies }) => technologies.length > 0);

  return (
    <>
      <section className="py-20 sm:py-28">
        <h1 className="max-w-[22ch] text-4xl font-semibold tracking-tight sm:text-6xl">
          {data.profile
            ? isIndonesian
              ? data.profile.headlineIdn
              : data.profile.headlineEn
            : t("heroFallback")}
        </h1>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            className="rounded-md bg-accent px-4 py-2.5 font-medium text-accent-foreground"
            href="#projects"
          >
            {t("viewProjects")}
          </a>
          {data.profile?.cvUrl && (
            <a
              className="font-medium text-accent hover:underline"
              download
              href={data.profile.cvUrl}
            >
              {t("downloadCv")}
            </a>
          )}
        </div>
      </section>

      <section aria-labelledby="projects-title" className="scroll-mt-24" id="projects">
        <h2 className="text-2xl font-semibold tracking-tight" id="projects-title">
          {t("projectsTitle")}
        </h2>
        <div className="mt-7 space-y-5">
          {data.projects.map((project) => (
            <ProjectCard key={project.id} locale={locale} project={project} />
          ))}
        </div>
      </section>

      {data.profile && (
        <section
          aria-labelledby="about-title"
          className="scroll-mt-24"
          id="about"
        >
          <h2 className="text-2xl font-semibold tracking-tight" id="about-title">
            {t("aboutTitle")}
          </h2>
          {data.profile.photoUrl && (
            <Image
              alt={data.profile.fullName}
              className="mt-6 max-h-[28rem] w-auto rounded-xl object-cover"
              height={720}
              src={data.profile.photoUrl}
              unoptimized
              width={960}
            />
          )}
          <p className="mt-6 max-w-[70ch] whitespace-pre-line text-lg leading-8 text-muted">
            {isIndonesian ? data.profile.aboutIdn : data.profile.aboutEn}
          </p>
        </section>
      )}

      {data.experiences.length > 0 && (
        <section aria-labelledby="experience-title">
          <h2
            className="text-2xl font-semibold tracking-tight"
            id="experience-title"
          >
            {t("experienceTitle")}
          </h2>
          <ol className="mt-7 space-y-8 border-l border-foreground/15 pl-6">
            {data.experiences.map((experience) => (
              <li className="relative" key={experience.id}>
                <span
                  aria-hidden="true"
                  className="absolute -left-[1.72rem] top-2 size-2 rounded-full bg-accent"
                />
                <h3 className="font-semibold">
                  {isIndonesian ? experience.positionIdn : experience.positionEn}
                </h3>
                <p className="mt-1 text-muted">{experience.company}</p>
                <p className="mt-1 text-sm text-muted">
                  {formatExperienceDate(experience.startDate, locale)} –{" "}
                  {experience.endDate
                    ? formatExperienceDate(experience.endDate, locale)
                    : t("now")}
                </p>
                <p className="mt-3 max-w-[70ch] whitespace-pre-line text-muted">
                  {isIndonesian
                    ? experience.descriptionIdn
                    : experience.descriptionEn}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {groupedTechnologies.length > 0 && (
        <section aria-labelledby="technology-title">
          <h2
            className="text-2xl font-semibold tracking-tight"
            id="technology-title"
          >
            {t("technologyTitle")}
          </h2>
          <div className="mt-7 grid gap-7 sm:grid-cols-2">
            {groupedTechnologies.map(({ category, technologies }) => (
              <div key={category}>
                <h3 className="font-medium text-muted">
                  {t(`categories.${category}`)}
                </h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {technologies.map((technology) => (
                    <li
                      className="rounded-md border border-foreground/15 px-3 py-2 text-sm"
                      key={technology.id}
                    >
                      {technology.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.profile && (
        <section
          aria-labelledby="contact-title"
          className="scroll-mt-24 border-t border-foreground/10 pt-12"
          id="contact"
        >
          <h2 className="text-2xl font-semibold tracking-tight" id="contact-title">
            {t("contactTitle")}
          </h2>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
            <li>
              <a
                className="font-medium text-accent hover:underline"
                href={`mailto:${data.profile.email}`}
              >
                {data.profile.email}
              </a>
            </li>
            {data.profile.githubUrl && (
              <li>
                <a
                  className="font-medium text-accent hover:underline"
                  href={data.profile.githubUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  GitHub
                </a>
              </li>
            )}
            {data.profile.linkedinUrl && (
              <li>
                <a
                  className="font-medium text-accent hover:underline"
                  href={data.profile.linkedinUrl}
                  rel="noreferrer"
                  target="_blank"
                >
                  LinkedIn
                </a>
              </li>
            )}
            {whatsappNumber && (
              <li>
                <a
                  className="font-medium text-accent hover:underline"
                  href={`https://wa.me/${whatsappNumber}`}
                  rel="noreferrer"
                  target="_blank"
                >
                  {t("whatsapp")}
                </a>
              </li>
            )}
          </ul>
        </section>
      )}
    </>
  );
}
