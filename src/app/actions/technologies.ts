"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import {
  createTechnologySchema,
  deleteTechnologySchema,
  updateTechnologySchema,
} from "@/lib/validation/technology";

export type TechnologyActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<
    Record<"id" | "name" | "category" | "iconUrl" | "sortOrder", string[]>
  >;
};

function isPrismaError(
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

function technologyFormData(formData: FormData) {
  return {
    name: formData.get("name"),
    category: formData.get("category"),
    iconUrl: formData.get("iconUrl") ?? "",
    sortOrder: formData.get("sortOrder"),
  };
}

export async function createTechnologyAction(
  _previousState: TechnologyActionState | undefined,
  formData: FormData,
): Promise<TechnologyActionState> {
  await requireAdmin();

  const parsed = createTechnologySchema.safeParse(technologyFormData(formData));
  if (!parsed.success) {
    return {
      error: "Periksa kembali data teknologi.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.technology.create({ data: parsed.data });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { error: "Nama teknologi tersebut sudah digunakan." };
    }

    throw error;
  }

  revalidatePath("/admin/technologies");
  return { success: "Teknologi berhasil ditambahkan." };
}

export async function updateTechnologyAction(
  _previousState: TechnologyActionState | undefined,
  formData: FormData,
): Promise<TechnologyActionState> {
  await requireAdmin();

  const parsed = updateTechnologySchema.safeParse({
    ...technologyFormData(formData),
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "Periksa kembali data teknologi.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, ...data } = parsed.data;
  try {
    await prisma.technology.update({ where: { id }, data });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { error: "Nama teknologi tersebut sudah digunakan." };
    }
    if (isPrismaError(error, "P2025")) {
      return { error: "Teknologi tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  revalidatePath("/admin/technologies");
  return { success: "Perubahan teknologi berhasil disimpan." };
}

export async function deleteTechnologyAction(
  _previousState: TechnologyActionState | undefined,
  formData: FormData,
): Promise<TechnologyActionState> {
  await requireAdmin();

  const parsed = deleteTechnologySchema.safeParse({
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "ID teknologi tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await prisma.technology.delete({ where: { id: parsed.data.id } });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return { error: "Teknologi tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  revalidatePath("/admin/technologies");
  return { success: "Teknologi berhasil dihapus." };
}
