import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { TechnologyManager } from "./technology-manager";

export default async function TechnologiesPage() {
  await requireAdmin();

  const technologies = await prisma.technology.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      category: true,
      iconUrl: true,
      sortOrder: true,
      _count: { select: { projects: true } },
    },
  });

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Technologies</h1>
      <p className="mt-2 text-slate-600">
        Kelola teknologi yang dapat dipilih untuk project.
      </p>
      <TechnologyManager technologies={technologies} />
    </section>
  );
}
