"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { requireAdmin } from "@/lib/auth-guard";
import { deleteStoredUpload, inspectImageUpload, inspectPdfUpload, saveImageUpload, savePdfUpload } from "@/lib/uploads";
import { prisma } from "@/lib/db";
import {
  profileCvUploadSchema,
  profilePhotoUploadSchema,
  removeProfileMediaSchema,
} from "@/lib/validation/upload";

type ProfileMediaField = "file" | "mediaType";

export type ProfileMediaActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ProfileMediaField, string[]>>;
};

function isPrismaError(
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

function revalidateProfile() {
  revalidatePath("/admin/profile");
}

export async function uploadProfilePhotoAction(
  _previousState: ProfileMediaActionState | undefined,
  formData: FormData,
): Promise<ProfileMediaActionState> {
  await requireAdmin();

  const parsed = profilePhotoUploadSchema.safeParse({
    file: formData.get("file"),
  });
  if (!parsed.success) {
    return {
      error: "Pilih file foto profile yang valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const profile = await prisma.profile.findUnique({
    where: { id: 1 },
    select: { photoUrl: true },
  });
  if (!profile) {
    return { error: "Simpan data profile terlebih dahulu." };
  }

  const inspection = await inspectImageUpload(parsed.data.file);
  if (!inspection.success) {
    return {
      error: inspection.error,
      fieldErrors: { file: [inspection.error] },
    };
  }

  const newPhotoUrl = await saveImageUpload(inspection.image);
  try {
    await prisma.profile.update({
      where: { id: 1 },
      data: { photoUrl: newPhotoUrl },
    });
  } catch (error) {
    await deleteStoredUpload(newPhotoUrl);
    if (isPrismaError(error, "P2025")) {
      return { error: "Profile tidak ditemukan. Simpan datanya kembali." };
    }

    throw error;
  }

  await deleteStoredUpload(profile.photoUrl);
  revalidateProfile();
  return { success: "Foto profile berhasil diperbarui." };
}

export async function uploadProfileCvAction(
  _previousState: ProfileMediaActionState | undefined,
  formData: FormData,
): Promise<ProfileMediaActionState> {
  await requireAdmin();

  const parsed = profileCvUploadSchema.safeParse({
    file: formData.get("file"),
  });
  if (!parsed.success) {
    return {
      error: "Pilih file CV PDF yang valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const profile = await prisma.profile.findUnique({
    where: { id: 1 },
    select: { cvUrl: true },
  });
  if (!profile) {
    return { error: "Simpan data profile terlebih dahulu." };
  }

  const inspection = await inspectPdfUpload(parsed.data.file);
  if (!inspection.success) {
    return {
      error: inspection.error,
      fieldErrors: { file: [inspection.error] },
    };
  }

  const newCvUrl = await savePdfUpload(inspection.pdf);
  try {
    await prisma.profile.update({
      where: { id: 1 },
      data: { cvUrl: newCvUrl },
    });
  } catch (error) {
    await deleteStoredUpload(newCvUrl);
    if (isPrismaError(error, "P2025")) {
      return { error: "Profile tidak ditemukan. Simpan datanya kembali." };
    }

    throw error;
  }

  await deleteStoredUpload(profile.cvUrl);
  revalidateProfile();
  return { success: "CV berhasil diperbarui." };
}

export async function removeProfileMediaAction(
  _previousState: ProfileMediaActionState | undefined,
  formData: FormData,
): Promise<ProfileMediaActionState> {
  await requireAdmin();

  const parsed = removeProfileMediaSchema.safeParse({
    mediaType: formData.get("mediaType"),
  });
  if (!parsed.success) {
    return {
      error: "Jenis media profile tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const profile = await prisma.profile.findUnique({
    where: { id: 1 },
    select: { photoUrl: true, cvUrl: true },
  });
  if (!profile) {
    return { error: "Profile belum tersedia." };
  }

  const oldUrl = parsed.data.mediaType === "photo" ? profile.photoUrl : profile.cvUrl;
  if (!oldUrl) {
    return { error: "File tersebut belum diunggah." };
  }

  try {
    await prisma.profile.update({
      where: { id: 1 },
      data:
        parsed.data.mediaType === "photo"
          ? { photoUrl: null }
          : { cvUrl: null },
    });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return { error: "Profile tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  await deleteStoredUpload(oldUrl);
  revalidateProfile();
  return {
    success:
      parsed.data.mediaType === "photo"
        ? "Foto profile berhasil dihapus."
        : "CV berhasil dihapus.",
  };
}
