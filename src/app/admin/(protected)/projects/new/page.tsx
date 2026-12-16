import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { ProjectForm } from "../project-form";

export default async function NewProjectPage() {
  await requireAdmin();

  const technologies = await prisma.technology.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: { id: true, name: true, category: true },
  });

  return (
    <section>
      <Link className="text-sm text-blue-800 hover:underline" href="/admin/projects">
        Kembali ke Projects
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Tambah project
      </h1>
      <p className="mt-2 text-sm text-slate-600">
        Upload thumbnail dan galeri akan tersedia pada tahap berikutnya.
      </p>
      <ProjectForm
        mode="create"
        technologies={technologies}
        initialValues={{
          slug: "",
          titleIdn: "",
          titleEn: "",
          summaryIdn: "",
          summaryEn: "",
          descriptionIdn: "",
          descriptionEn: "",
          roleIdn: "",
          roleEn: "",
          demoUrl: "",
          repoUrl: "",
          isFeatured: false,
          isPublished: false,
          sortOrder: 0,
          technologyIds: [],
        }}
      />
    </section>
  );
}
