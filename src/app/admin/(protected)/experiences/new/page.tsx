import Link from "next/link";
import { requireAdmin } from "@/lib/auth-guard";
import { ExperienceForm } from "../experience-form";

export default async function NewExperiencePage() {
  await requireAdmin();

  return (
    <section>
      <Link
        className="text-sm text-blue-800 underline underline-offset-4"
        href="/admin/experiences"
      >
        Kembali ke Experiences
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">
        Tambah pengalaman
      </h1>
      <ExperienceForm
        initialValues={{
          company: "",
          positionIdn: "",
          positionEn: "",
          descriptionIdn: "",
          descriptionEn: "",
          startDate: "",
          endDate: "",
          sortOrder: 0,
        }}
        mode="create"
      />
    </section>
  );
}
