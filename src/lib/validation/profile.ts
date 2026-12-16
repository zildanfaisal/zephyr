import { z } from "zod";
import { optionalHttpUrlSchema } from "@/lib/validation/url";

const requiredText = (label: string, maximum = 191) =>
  z.string().trim().min(1, `${label} wajib diisi.`).max(maximum);

const optionalContact = z
  .union([z.literal(""), z.string().trim().max(64)])
  .transform((value) => (value === "" ? null : value));

export const profileSchema = z.object({
  fullName: requiredText("Nama lengkap"),
  headlineIdn: requiredText("Headline Indonesia"),
  headlineEn: requiredText("Headline English"),
  aboutIdn: requiredText("Tentang Indonesia", 16_000),
  aboutEn: requiredText("Tentang English", 16_000),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254)
    .pipe(z.email({ error: "Masukkan email yang valid." })),
  githubUrl: optionalHttpUrlSchema,
  linkedinUrl: optionalHttpUrlSchema,
  whatsapp: optionalContact,
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
