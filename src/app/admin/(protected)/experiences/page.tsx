import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { ExperienceList } from "./experience-list";

export default async function ExperiencesPage() {
  await requireAdmin();

  const experiences = await prisma.experience.findMany({
    orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }],
    select: {
      id: true,
      company: true,
      positionIdn: true,
      positionEn: true,
      startDate: true,
      endDate: true,
      sortOrder: true,
    },
  });

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Experiences</h1>
          <p className="mt-2 text-slate-600">
            Kelola pengalaman kerja dan urutan tampilnya.
          </p>
        </div>
        <Link
          className="rounded-md bg-blue-800 px-4 py-2 text-sm font-medium text-white"
          href="/admin/experiences/new"
        >
          Tambah pengalaman
        </Link>
      </div>
      <ExperienceList
        experiences={experiences.map((experience) => ({
          ...experience,
          startDate: experience.startDate.toISOString().slice(0, 10),
          endDate: experience.endDate?.toISOString().slice(0, 10) ?? null,
        }))}
      />
    </section>
  );
}
