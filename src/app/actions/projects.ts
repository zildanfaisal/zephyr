"use server";

import { revalidatePath } from "next/cache";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth-guard";
import { deleteStoredUploads } from "@/lib/uploads";
import {
  createProjectSchema,
  deleteProjectSchema,
  projectSlugFromForm,
  updateProjectSchema,
} from "@/lib/validation/project";

type ProjectField =
  | "id"
  | "slug"
  | "titleIdn"
  | "titleEn"
  | "summaryIdn"
  | "summaryEn"
  | "descriptionIdn"
  | "descriptionEn"
  | "roleIdn"
  | "roleEn"
  | "demoUrl"
  | "repoUrl"
  | "isFeatured"
  | "isPublished"
  | "sortOrder"
  | "technologyIds";

export type ProjectActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Partial<Record<ProjectField, string[]>>;
};

function isPrismaError(
  error: unknown,
  code: string,
): error is Prisma.PrismaClientKnownRequestError {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError && error.code === code
  );
}

function projectFormData(formData: FormData) {
  const titleIdn = formData.get("titleIdn");

  return {
    slug: projectSlugFromForm(formData.get("slug"), titleIdn),
    titleIdn,
    titleEn: formData.get("titleEn"),
    summaryIdn: formData.get("summaryIdn"),
    summaryEn: formData.get("summaryEn"),
    descriptionIdn: formData.get("descriptionIdn"),
    descriptionEn: formData.get("descriptionEn"),
    roleIdn: formData.get("roleIdn") ?? "",
    roleEn: formData.get("roleEn") ?? "",
    demoUrl: formData.get("demoUrl") ?? "",
    repoUrl: formData.get("repoUrl") ?? "",
    isFeatured: formData.get("isFeatured") ?? null,
    isPublished: formData.get("isPublished") ?? null,
    sortOrder: formData.get("sortOrder"),
    technologyIds: formData.getAll("technologyIds"),
  };
}

async function selectedTechnologiesExist(ids: number[]): Promise<boolean> {
  if (ids.length === 0) {
    return true;
  }

  const count = await prisma.technology.count({
    where: { id: { in: ids } },
  });

  return count === ids.length;
}

function projectTechnologyRelations(ids: number[]) {
  return {
    create: ids.map((technologyId) => ({
      technology: { connect: { id: technologyId } },
    })),
  };
}

function revalidateProjectPages(id?: number) {
  revalidatePath("/admin/projects");
  if (id !== undefined) {
    revalidatePath(`/admin/projects/${id}/edit`);
  }
}

export async function createProjectAction(
  _previousState: ProjectActionState | undefined,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();

  const parsed = createProjectSchema.safeParse(projectFormData(formData));
  if (!parsed.success) {
    return {
      error: "Periksa kembali data project.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { technologyIds, ...projectData } = parsed.data;
  if (!(await selectedTechnologiesExist(technologyIds))) {
    return { error: "Salah satu teknologi pilihan tidak ditemukan." };
  }

  try {
    await prisma.project.create({
      data: {
        ...projectData,
        technologies: projectTechnologyRelations(technologyIds),
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { error: "Slug tersebut sudah digunakan project lain." };
    }
    if (isPrismaError(error, "P2025")) {
      return { error: "Salah satu teknologi pilihan tidak lagi tersedia." };
    }

    throw error;
  }

  revalidateProjectPages();
  return { success: "Project berhasil ditambahkan." };
}

export async function updateProjectAction(
  _previousState: ProjectActionState | undefined,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();

  const parsed = updateProjectSchema.safeParse({
    ...projectFormData(formData),
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "Periksa kembali data project.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const { id, technologyIds, ...projectData } = parsed.data;
  if (!(await selectedTechnologiesExist(technologyIds))) {
    return { error: "Salah satu teknologi pilihan tidak ditemukan." };
  }

  try {
    await prisma.project.update({
      where: { id },
      data: {
        ...projectData,
        technologies: {
          deleteMany: {},
          ...projectTechnologyRelations(technologyIds),
        },
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2002")) {
      return { error: "Slug tersebut sudah digunakan project lain." };
    }
    if (isPrismaError(error, "P2025")) {
      return {
        error: "Project tidak ditemukan atau teknologi pilihan tidak lagi tersedia.",
      };
    }

    throw error;
  }

  revalidateProjectPages(id);
  return { success: "Perubahan project berhasil disimpan." };
}

export async function deleteProjectAction(
  _previousState: ProjectActionState | undefined,
  formData: FormData,
): Promise<ProjectActionState> {
  await requireAdmin();

  const parsed = deleteProjectSchema.safeParse({
    id: formData.get("id"),
  });
  if (!parsed.success) {
    return {
      error: "ID project tidak valid.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let deletedProject: {
    thumbnailUrl: string | null;
    images: { imageUrl: string }[];
  };
  try {
    deletedProject = await prisma.project.delete({
      where: { id: parsed.data.id },
      select: {
        thumbnailUrl: true,
        images: { select: { imageUrl: true } },
      },
    });
  } catch (error) {
    if (isPrismaError(error, "P2025")) {
      return { error: "Project tidak ditemukan. Muat ulang halaman." };
    }

    throw error;
  }

  await deleteStoredUploads([
    deletedProject.thumbnailUrl,
    ...deletedProject.images.map((image) => image.imageUrl),
  ]);
  revalidateProjectPages();
  return { success: "Project berhasil dihapus." };
}
