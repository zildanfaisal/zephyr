import { z } from "zod";

const formId = z
  .string()
  .trim()
  .regex(/^\d+$/, "ID pengalaman tidak valid.")
  .transform(Number)
  .pipe(z.number().int().positive().max(2_147_483_647));

export const experienceRouteIdSchema = formId;

const nonNegativeOrder = z
  .string()
  .trim()
  .regex(/^\d+$/, "Urutan harus berupa bilangan bulat.")
  .transform(Number)
  .pipe(z.number().int().min(0).max(2_147_483_647));

const requiredText = (label: string, maximum = 191) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(maximum);

export const experienceFieldsSchema = z
  .object({
    company: requiredText("Nama perusahaan"),
    positionIdn: requiredText("Posisi Indonesia"),
    positionEn: requiredText("Posisi English"),
    descriptionIdn: requiredText("Deskripsi Indonesia", 16_000),
    descriptionEn: requiredText("Deskripsi English", 16_000),
    startDate: z.iso.date({ error: "Tanggal mulai tidak valid." }),
    endDate: z.union([
      z.literal(""),
      z.iso.date({ error: "Tanggal selesai tidak valid." }),
    ]),
    sortOrder: nonNegativeOrder,
  })
  .refine(
    (values) => !values.endDate || values.endDate >= values.startDate,
    {
      message: "Tanggal selesai tidak boleh sebelum tanggal mulai.",
      path: ["endDate"],
    },
  );

export const createExperienceSchema = experienceFieldsSchema;
export const updateExperienceSchema = experienceFieldsSchema.extend({
  id: formId,
});
export const deleteExperienceSchema = z.object({ id: formId });

export type ExperienceFields = z.infer<typeof experienceFieldsSchema>;
