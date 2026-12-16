"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import {
  createExperienceSchema,
  deleteExperienceSchema,
  updateExperienceSchema,
} from "@/lib/validation/experience";

type ExperienceField =
  | "id"
  | "company"
  | "positionIdn"
  | "positionEn"
  | "descriptionIdn"
  | "descriptionEn"
  | "startDate"
  | "endDate"
  | "sortOrder";

export type ExperienceActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ExperienceField, string[]>>;
};

function isPrismaError(
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

function experienceFormData(formData: FormData) {
  return {
    company: formData.get("company"),
    positionIdn: formData.get("positionIdn"),
    positionEn: formData.get("positionEn"),
    descriptionIdn: formData.get("descriptionIdn"),
    descriptionEn: formData.get("descriptionEn"),
    startDate: formData.get("startDate"),
    endDate: formData.get("endDate") ?? "",
    sortOrder: formData.get("sortOrder"),
  };
}

function dateToDatabase(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function revalidateExperiencePages(id?: number) {
  revalidatePath("/admin/experiences");
  if (id !== undefined) {
    revalidatePath(`/admin/experiences/${id}/edit`);
  }
}

export async function createExperienceAction(
  _previousState: ExperienceActionState | undefined,
  formData: FormData,
): Promise<ExperienceActionState> {
  await requireAdmin();

  const parsed = createExperienceSchema.safeParse(experienceFormData(formData));
  if (!parsed.success) {
    return {
      error: "Periksa kembali data pengalaman.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { startDate, endDate, ...data } = parsed.data;
  await prisma.experience.create({
    data: {
      ...data,
      startDate: dateToDatabase(startDate),
      endDate: endDate ? dateToDatabase(endDate) : null,
    },
  });

  revalidateExperiencePages();
  return { success: "Pengalaman berhasil ditambahkan." };
}

export async function updateExperienceAction(
  _previousState: ExperienceActionState | undefined,
  formData: FormData,
): Promise<ExperienceActionState> {
  await requireAdmin();

  const parsed = updateExperienceSchema.safeParse({
    ...experienceFormData(formData),
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "Periksa kembali data pengalaman.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, startDate, endDate, ...data } = parsed.data;
  try {
    await prisma.experience.update({
      where: { id },
      data: {
        ...data,
        startDate: dateToDatabase(startDate),
        endDate: endDate ? dateToDatabase(endDate) : null,
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return { error: "Pengalaman tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  revalidateExperiencePages(id);
  return { success: "Perubahan pengalaman berhasil disimpan." };
}

export async function deleteExperienceAction(
  _previousState: ExperienceActionState | undefined,
  formData: FormData,
): Promise<ExperienceActionState> {
  await requireAdmin();

  const parsed = deleteExperienceSchema.safeParse({
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "ID pengalaman tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.experience.delete({ where: { id: parsed.data.id } });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return { error: "Pengalaman tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  revalidateExperiencePages();
  return { success: "Pengalaman berhasil dihapus." };
}
