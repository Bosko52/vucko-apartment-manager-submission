import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Unesite e-mail adresu.")
  .max(255, "E-mail adresa je predugačka.")
  .email("E-mail adresa nije ispravna.");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Unesite lozinku.").max(72, "Lozinka je predugačka."),
});

export const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(8, "Lozinka mora imati najmanje 8 znakova.")
    .max(72, "Lozinka je predugačka."),
});

export type AuthValues = z.infer<typeof loginSchema>;
