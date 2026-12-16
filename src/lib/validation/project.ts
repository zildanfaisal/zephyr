import { z } from "zod";
import { slugifyProjectTitle } from "@/lib/project-slug";
import { optionalHttpUrlSchema } from "@/lib/validation/url";

const formProjectId = z
  .string()
  .trim()
  .regex(/^\d+$/, "ID project tidak valid.")
  .transform(Number)
  .pipe(z.number().int().positive().max(2_147_483_647));

export const projectRouteIdSchema = formProjectId;

const nonNegativeInteger = z
  .string()
  .trim()
  .regex(/^\d+$/, "Masukkan bilangan bulat yang valid.")
  .transform(Number)
  .pipe(z.number().int().min(0).max(2_147_483_647));

const technologyId = z
  .string()
  .trim()
  .regex(/^\d+$/, "ID teknologi tidak valid.")
  .transform(Number)
  .pipe(z.number().int().positive().max(2_147_483_647));

const slug = z
  .string()
  .trim()
  .min(1, "Slug wajib diisi.")
  .max(191, "Slug terlalu panjang.")
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Gunakan huruf kecil, angka, dan tanda hubung.");

const title = z.string().trim().min(1, "Judul wajib diisi.").max(191);
const content = z.string().trim().min(1, "Konten wajib diisi.").max(16_000);
const optionalRole = z
  .union([z.literal(""), z.string().trim().max(191)])
  .transform((value) => (value === "" ? null : value));
const checkbox = z
  .union([z.literal("on"), z.literal(null)])
  .transform((value) => value === "on");
const technologyIds = z
  .array(technologyId)
  .refine((ids) => new Set(ids).size === ids.length, {
    message: "Teknologi yang sama tidak boleh dipilih lebih dari sekali.",
  });

export const projectFieldsSchema = z.object({
  slug,
  titleIdn: title,
  titleEn: title,
  summaryIdn: content,
  summaryEn: content,
  descriptionIdn: content,
  descriptionEn: content,
  roleIdn: optionalRole,
  roleEn: optionalRole,
  demoUrl: optionalHttpUrlSchema,
  repoUrl: optionalHttpUrlSchema,
  isFeatured: checkbox,
  isPublished: checkbox,
  sortOrder: nonNegativeInteger,
  technologyIds,
});

export const createProjectSchema = projectFieldsSchema;
export const updateProjectSchema = projectFieldsSchema.extend({
  id: formProjectId,
});
export const deleteProjectSchema = z.object({
  id: formProjectId,
});

export function projectSlugFromForm(
  submittedSlug: FormDataEntryValue | null,
  titleIdn: FormDataEntryValue | null,
): FormDataEntryValue | null {
  if (
    submittedSlug === null ||
    (typeof submittedSlug === "string" && submittedSlug.trim() === "")
  ) {
    return typeof titleIdn === "string"
      ? slugifyProjectTitle(titleIdn)
      : submittedSlug;
  }

  return submittedSlug;
}

export type ProjectFields = z.infer<typeof projectFieldsSchema>;
