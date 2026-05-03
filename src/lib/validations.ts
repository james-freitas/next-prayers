import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Mínimo 6 caracteres"),
});

export const signupSchema = z
  .object({
    name: z.string().min(2, "Nome muito curto"),
    email: z.string().email("Email inválido"),
    password: z.string().min(6, "Mínimo 6 caracteres"),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Senhas não coincidem",
    path: ["confirmPassword"],
  });

export const personSchema = z.object({
  name: z.string().min(2, "Nome muito curto"),
  description: z.string().optional(),
  avatarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida").optional(),
});

export const reasonSchema = z.object({
  title: z.string().min(2, "Título muito curto"),
  description: z.string().optional(),
  personId: z.string().cuid("ID inválido"),
});

export const prayerSchema = z.object({
  personId: z.string().cuid("ID inválido"),
  reasonId: z.string().cuid().optional(),
  notes: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SignupInput = z.infer<typeof signupSchema>;
export type PersonInput = z.infer<typeof personSchema>;
export type ReasonInput = z.infer<typeof reasonSchema>;
export type PrayerInput = z.infer<typeof prayerSchema>;
