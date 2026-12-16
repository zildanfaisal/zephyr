"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { deleteStoredUpload, saveImageUpload, inspectImageUpload } from "@/lib/uploads";
import { requireAdmin } from "@/lib/auth-guard";
import {
  addProjectImageSchema,
  deleteProjectImageSchema,
  projectThumbnailUploadSchema,
  replaceProjectImageSchema,
  updateProjectImageSchema,
} from "@/lib/validation/upload";

type ProjectMediaField =
  | "projectId"
  | "imageId"
  | "file"
  | "captionIdn"
  | "captionEn"
  | "sortOrder";

export type ProjectMediaActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ProjectMediaField, string[]>>;
};

function isPrismaError(
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

function revalidateProjectMedia(projectId: number) {
  revalidatePath("/admin/projects");
  revalidatePath(`/admin/projects/${projectId}/edit`);
}

export async function uploadProjectThumbnailAction(
  _previousState: ProjectMediaActionState | undefined,
  formData: FormData,
): Promise<ProjectMediaActionState> {
  await requireAdmin();

  const parsed = projectThumbnailUploadSchema.safeParse({
    projectId: formData.get("projectId"),
    file: formData.get("file"),
  });
  if (!parsed.success) {
    return {
      error: "Pilih gambar thumbnail yang valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const project = await prisma.project.findUnique({
    where: { id: parsed.data.projectId },
    select: { thumbnailUrl: true },
  });
  if (!project) {
    return { error: "Project tidak ditemukan. Muat ulang halaman." };
  }

  const inspection = await inspectImageUpload(parsed.data.file);
  if (!inspection.success) {
    return {
      error: inspection.error,
      fieldErrors: { file: [inspection.error] },
    };
  }

  const newImageUrl = await saveImageUpload(inspection.image);
  try {
    await prisma.project.update({
      where: { id: parsed.data.projectId },
      data: { thumbnailUrl: newImageUrl },
    });
  } catch (error) {
    await deleteStoredUpload(newImageUrl);
    if (isPrismaError(error, "P2025")) {
      return { error: "Project tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  await deleteStoredUpload(project.thumbnailUrl);
  revalidateProjectMedia(parsed.data.projectId);
  return { success: "Thumbnail project berhasil diperbarui." };
}

export async function addProjectImageAction(
  _previousState: ProjectMediaActionState | undefined,
  formData: FormData,
): Promise<ProjectMediaActionState> {
  await requireAdmin();

  const parsed = addProjectImageSchema.safeParse({
    projectId: formData.get("projectId"),
    file: formData.get("file"),
    captionIdn: formData.get("captionIdn") ?? "",
    captionEn: formData.get("captionEn") ?? "",
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    return {
      error: "Periksa kembali data gambar galeri.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const projectExists = await prisma.project.findUnique({
    where: { id: parsed.data.projectId },
    select: { id: true },
  });
  if (!projectExists) {
    return { error: "Project tidak ditemukan. Muat ulang halaman." };
  }

  const inspection = await inspectImageUpload(parsed.data.file);
  if (!inspection.success) {
    return {
      error: inspection.error,
      fieldErrors: { file: [inspection.error] },
    };
  }

  const imageUrl = await saveImageUpload(inspection.image);
  try {
    await prisma.projectImage.create({
      data: {
        projectId: parsed.data.projectId,
        imageUrl,
        captionIdn: parsed.data.captionIdn,
        captionEn: parsed.data.captionEn,
        sortOrder: parsed.data.sortOrder,
      },
    });
  } catch (error) {
    await deleteStoredUpload(imageUrl);
    if (isPrismaError(error, "P2025") || isPrismaError(error, "P2003")) {
      return { error: "Project tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  revalidateProjectMedia(parsed.data.projectId);
  return { success: "Gambar berhasil ditambahkan ke galeri." };
}

export async function replaceProjectImageAction(
  _previousState: ProjectMediaActionState | undefined,
  formData: FormData,
): Promise<ProjectMediaActionState> {
  await requireAdmin();

  const parsed = replaceProjectImageSchema.safeParse({
    projectId: formData.get("projectId"),
    imageId: formData.get("imageId"),
    file: formData.get("file"),
  });
  if (!parsed.success) {
    return {
      error: "Pilih gambar pengganti yang valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const existingImage = await prisma.projectImage.findFirst({
    where: {
      id: parsed.data.imageId,
      projectId: parsed.data.projectId,
    },
    select: { imageUrl: true },
  });
  if (!existingImage) {
    return { error: "Gambar tidak ditemukan pada project ini." };
  }

  const inspection = await inspectImageUpload(parsed.data.file);
  if (!inspection.success) {
    return {
      error: inspection.error,
      fieldErrors: { file: [inspection.error] },
    };
  }

  const newImageUrl = await saveImageUpload(inspection.image);
  try {
    await prisma.projectImage.update({
      where: { id: parsed.data.imageId },
      data: { imageUrl: newImageUrl },
    });
  } catch (error) {
    await deleteStoredUpload(newImageUrl);
    if (isPrismaError(error, "P2025")) {
      return { error: "Gambar tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  await deleteStoredUpload(existingImage.imageUrl);
  revalidateProjectMedia(parsed.data.projectId);
  return { success: "Gambar galeri berhasil diganti." };
}

export async function updateProjectImageAction(
  _previousState: ProjectMediaActionState | undefined,
  formData: FormData,
): Promise<ProjectMediaActionState> {
  await requireAdmin();

  const parsed = updateProjectImageSchema.safeParse({
    projectId: formData.get("projectId"),
    imageId: formData.get("imageId"),
    captionIdn: formData.get("captionIdn") ?? "",
    captionEn: formData.get("captionEn") ?? "",
    sortOrder: formData.get("sortOrder"),
  });
  if (!parsed.success) {
    return {
      error: "Periksa kembali caption dan urutan gambar.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const updated = await prisma.projectImage.updateMany({
    where: {
      id: parsed.data.imageId,
      projectId: parsed.data.projectId,
    },
    data: {
      captionIdn: parsed.data.captionIdn,
      captionEn: parsed.data.captionEn,
      sortOrder: parsed.data.sortOrder,
    },
  });
  if (updated.count === 0) {
    return { error: "Gambar tidak ditemukan pada project ini." };
  }

  revalidateProjectMedia(parsed.data.projectId);
  return { success: "Caption dan urutan gambar berhasil disimpan." };
}

export async function deleteProjectImageAction(
  _previousState: ProjectMediaActionState | undefined,
  formData: FormData,
): Promise<ProjectMediaActionState> {
  await requireAdmin();

  const parsed = deleteProjectImageSchema.safeParse({
    projectId: formData.get("projectId"),
    imageId: formData.get("imageId"),
  });
  if (!parsed.success) {
    return {
      error: "ID gambar tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const image = await prisma.projectImage.findFirst({
    where: {
      id: parsed.data.imageId,
      projectId: parsed.data.projectId,
    },
    select: { imageUrl: true },
  });
  if (!image) {
    return { error: "Gambar tidak ditemukan pada project ini." };
  }

  const deleted = await prisma.projectImage.deleteMany({
    where: {
      id: parsed.data.imageId,
      projectId: parsed.data.projectId,
    },
  });
  if (deleted.count === 0) {
    return { error: "Gambar tidak ditemukan pada project ini." };
  }

  await deleteStoredUpload(image.imageUrl);
  revalidateProjectMedia(parsed.data.projectId);
  return { success: "Gambar berhasil dihapus dari galeri." };
}
