"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { profileSchema } from "@/lib/validation/profile";

export type ProfileActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<
    Record<
      | "fullName"
      | "headlineIdn"
      | "headlineEn"
      | "aboutIdn"
      | "aboutEn"
      | "email"
      | "githubUrl"
      | "linkedinUrl"
      | "whatsapp",
      string[]
    >
  >;
};

function profileFormData(formData: FormData) {
  return {
    fullName: formData.get("fullName"),
    headlineIdn: formData.get("headlineIdn"),
    headlineEn: formData.get("headlineEn"),
    aboutIdn: formData.get("aboutIdn"),
    aboutEn: formData.get("aboutEn"),
    email: formData.get("email"),
    githubUrl: formData.get("githubUrl") ?? "",
    linkedinUrl: formData.get("linkedinUrl") ?? "",
    whatsapp: formData.get("whatsapp") ?? "",
  };
}

export async function updateProfileAction(
  _previousState: ProfileActionState | undefined,
  formData: FormData,
): Promise<ProfileActionState> {
  await requireAdmin();

  const parsed = profileSchema.safeParse(profileFormData(formData));
  if (!parsed.success) {
    return {
      error: "Periksa kembali data profile.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  await prisma.profile.upsert({
    where: { id: 1 },
    create: { id: 1, ...parsed.data },
    update: parsed.data,
  });

  revalidatePath("/admin/profile");
  return { success: "Profile berhasil disimpan." };
}
