import { z } from "zod";

const httpUrlSchema = z
  .string()
  .trim()
  .max(2048, "URL terlalu panjang.")
  .url("Masukkan URL yang valid.")
  .refine((value) => /^https?:\/\//i.test(value), {
    message: "URL hanya boleh menggunakan HTTP atau HTTPS.",
  });

export const optionalHttpUrlSchema = z
  .union([z.literal(""), httpUrlSchema])
  .transform((value) => (value === "" ? null : value));
