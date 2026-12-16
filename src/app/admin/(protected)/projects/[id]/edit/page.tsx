import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { projectRouteIdSchema } from "@/lib/validation/project";
import { ProjectForm } from "../../project-form";
import { ProjectMediaManager } from "../../project-media-manager";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id: rawId } = await params;
  const parsedId = projectRouteIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    notFound();
  }

  const [project, technologies] = await Promise.all([
    prisma.project.findUnique({
      where: { id: parsedId.data },
      include: {
        technologies: { select: { technologyId: true } },
        images: {
          orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
          select: {
            id: true,
            imageUrl: true,
            captionIdn: true,
            captionEn: true,
            sortOrder: true,
          },
        },
      },
    }),
    prisma.technology.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true, category: true },
    }),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <section>
      <Link
        className="text-sm text-blue-800 underline underline-offset-4"
        href="/admin/projects"
      >
        Kembali ke Projects
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Edit project
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Kelola konten dan media project pada halaman ini.
      </p>
      <ProjectForm
        initialValues={{
          id: project.id,
          slug: project.slug,
          titleIdn: project.titleIdn,
          titleEn: project.titleEn,
          summaryIdn: project.summaryIdn,
          summaryEn: project.summaryEn,
          descriptionIdn: project.descriptionIdn,
          descriptionEn: project.descriptionEn,
          roleIdn: project.roleIdn ?? "",
          roleEn: project.roleEn ?? "",
          demoUrl: project.demoUrl ?? "",
          repoUrl: project.repoUrl ?? "",
          isFeatured: project.isFeatured,
          isPublished: project.isPublished,
          sortOrder: project.sortOrder,
          technologyIds: project.technologies.map(
            ({ technologyId }) => technologyId,
          ),
        }}
        mode="edit"
        technologies={technologies}
      />
      <ProjectMediaManager
        images={project.images}
        projectId={project.id}
        projectTitle={project.titleIdn}
        thumbnailUrl={project.thumbnailUrl}
      />
    </section>
  );
}
