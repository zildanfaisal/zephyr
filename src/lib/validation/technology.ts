import { z } from "zod";

export const technologyCategories = [
  "FRONTEND",
  "BACKEND",
  "DATABASE",
  "TOOLS",
] as const;

export type TechnologyCategory = (typeof technologyCategories)[number];

const databaseInteger = z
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

const httpUrl = z
  .string()
  .trim()
  .max(2048, "URL terlalu panjang.")
  .url("Masukkan URL yang valid.")
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "URL hanya boleh menggunakan HTTP atau HTTPS.",
  });

const optionalHttpUrl = z
  .union([z.literal(""), httpUrl])
  .transform((value) => (value === "" ? null : value));

export const createTechnologySchema = z.object({
  name: z.string().trim().min(1, "Nama teknologi wajib diisi.").max(191),
  category: z.enum(technologyCategories),
  iconUrl: optionalHttpUrl,
  sortOrder: databaseInteger,
});

export const updateTechnologySchema = createTechnologySchema.extend({
  id: technologyId,
});

export const deleteTechnologySchema = z.object({
  id: technologyId,
});

export type TechnologyFormValues = z.infer<typeof createTechnologySchema>;
