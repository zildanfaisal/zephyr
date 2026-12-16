import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { ProjectList } from "./project-list";

export default async function ProjectsPage() {
  await requireAdmin();

  const projects = await prisma.project.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      slug: true,
      titleIdn: true,
      titleEn: true,
      isFeatured: true,
      isPublished: true,
      sortOrder: true,
      _count: { select: { images: true, technologies: true } },
    },
  });

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-2 text-slate-600">
            Kelola konten, status, urutan, dan teknologi untuk setiap project.
          </p>
        </div>
        <Link
          className="rounded-md bg-blue-800 px-4 py-2 text-sm font-medium text-white"
          href="/admin/projects/new"
        >
          Tambah project
        </Link>
      </div>
      <ProjectList projects={projects} />
    </section>
  );
}
