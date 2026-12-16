import { z } from "zod";

export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
export const MAX_PDF_BYTES = 5 * 1024 * 1024;

const formId = z
  .string()
  .trim()
  .regex(/^\d+$/, "ID tidak valid.")
  .transform(Number)
  .pipe(z.number().int().positive().max(2_147_483_647));

const imageFile = z
  .custom<File>(
    (value): value is File =>
      typeof File !== "undefined" && value instanceof File,
    { message: "Pilih file gambar." },
  )
  .refine((file) => file.size > 0, "File gambar kosong.")
  .refine(
    (file) => file.size <= MAX_IMAGE_BYTES,
    "Ukuran gambar maksimal 2 MB.",
  );

const pdfFile = z
  .custom<File>(
    (value): value is File =>
      typeof File !== "undefined" && value instanceof File,
    { message: "Pilih file CV dalam format PDF." },
  )
  .refine((file) => file.size > 0, "File CV kosong.")
  .refine((file) => file.size <= MAX_PDF_BYTES, "Ukuran CV maksimal 5 MB.");

const optionalCaption = z
  .union([z.literal(""), z.string().trim().max(191)])
  .transform((value) => (value === "" ? null : value));

const nonNegativeOrder = z
  .string()
  .trim()
  .regex(/^\d+$/, "Urutan harus berupa bilangan bulat.")
  .transform(Number)
  .pipe(z.number().int().min(0).max(2_147_483_647));

export const projectThumbnailUploadSchema = z.object({
  projectId: formId,
  file: imageFile,
});

export const addProjectImageSchema = z.object({
  projectId: formId,
  file: imageFile,
  captionIdn: optionalCaption,
  captionEn: optionalCaption,
  sortOrder: nonNegativeOrder,
});

export const replaceProjectImageSchema = z.object({
  projectId: formId,
  imageId: formId,
  file: imageFile,
});

export const updateProjectImageSchema = z.object({
  projectId: formId,
  imageId: formId,
  captionIdn: optionalCaption,
  captionEn: optionalCaption,
  sortOrder: nonNegativeOrder,
});

export const deleteProjectImageSchema = z.object({
  projectId: formId,
  imageId: formId,
});

export const profilePhotoUploadSchema = z.object({ file: imageFile });
export const profileCvUploadSchema = z.object({ file: pdfFile });
export const removeProfileMediaSchema = z.object({
  mediaType: z.enum(["photo", "cv"]),
});

export const uploadFilenameSchema = z
  .string()
  .regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(?:jpg|png|webp|pdf)$/,
  );
