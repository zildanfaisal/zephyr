import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { experienceRouteIdSchema } from "@/lib/validation/experience";
import { ExperienceForm } from "../../experience-form";

export default async function EditExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id: rawId } = await params;
  const parsedId = experienceRouteIdSchema.safeParse(rawId);
  if (!parsedId.success) {
    notFound();
  }

  const experience = await prisma.experience.findUnique({
    where: { id: parsedId.data },
  });
  if (!experience) {
    notFound();
  }

  return (
    <section>
      <Link
        className="text-sm text-blue-800 underline underline-offset-4"
        href="/admin/experiences"
      >
        Kembali ke Experiences
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Edit pengalaman
      </h1>
      <ExperienceForm
        initialValues={{
          id: experience.id,
          company: experience.company,
          positionIdn: experience.positionIdn,
          positionEn: experience.positionEn,
          descriptionIdn: experience.descriptionIdn,
          descriptionEn: experience.descriptionEn,
          startDate: experience.startDate.toISOString().slice(0, 10),
          endDate: experience.endDate?.toISOString().slice(0, 10) ?? "",
          sortOrder: experience.sortOrder,
        }}
        mode="edit"
      />
    </section>
  );
}
