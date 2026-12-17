import { z } from "zod";
import { CATEGORIES, MODALITIES } from "./constants";

// Schemas compartilhados: usados no front-end (feedback imediato)
// e no back-end (API Routes e Server Actions).

const emailField = z
  .string()
  .trim()
  .min(1, "Informe seu e-mail.")
  .pipe(z.email({ message: "Informe um e-mail válido." }))
  .transform((value) => value.toLowerCase());

const passwordField = z
  .string()
  .min(6, "A senha precisa ter pelo menos 6 caracteres.")
  .max(100, "A senha pode ter no máximo 100 caracteres.");

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "O nome precisa ter pelo menos 3 caracteres.")
      .max(80, "O nome pode ter no máximo 80 caracteres."),
    email: emailField,
    password: passwordField,
    confirmPassword: z.string().min(1, "Confirme a senha."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "As senhas não coincidem.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "Informe sua senha."),
});

const futureDate = z
  .string()
  .min(1, "Informe a data e a hora do evento.")
  .refine((value) => !Number.isNaN(Date.parse(value)), "Data inválida.")
  .refine(
    (value) => Date.parse(value) > Date.now(),
    "A data do evento precisa estar no futuro.",
  );

export const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "O título precisa ter pelo menos 5 caracteres.")
    .max(120, "O título pode ter no máximo 120 caracteres."),
  description: z
    .string()
    .trim()
    .min(20, "A descrição precisa ter pelo menos 20 caracteres.")
    .max(2000, "A descrição pode ter no máximo 2000 caracteres."),
  category: z.enum(CATEGORIES, { message: "Escolha uma categoria válida." }),
  modality: z.enum(
    MODALITIES.map((item) => item.value),
    { message: "Escolha a modalidade do evento." },
  ),
  location: z
    .string()
    .trim()
    .min(3, "Informe o local ou o link do evento.")
    .max(200, "O local pode ter no máximo 200 caracteres."),
  date: futureDate,
  price: z.coerce
    .number({ message: "Informe um valor numérico." })
    .min(0, "O preço não pode ser negativo.")
    .max(100000, "O preço máximo é R$ 100.000,00."),
  capacity: z.coerce
    .number({ message: "Informe a capacidade." })
    .int("A capacidade precisa ser um número inteiro.")
    .min(1, "A capacidade precisa ser de pelo menos 1 vaga.")
    .max(100000, "A capacidade máxima é de 100.000 vagas."),
  imageUrl: z
    .union([
      z.literal(""),
      z.url({ message: "Informe uma URL válida (http ou https)." }),
    ])
    .optional(),
});

export const ticketRequestSchema = z.object({
  eventId: z
    .string()
    .trim()
    .min(1, "Evento não informado.")
    .max(200)
    .regex(/^[a-z0-9-]+$/, "Identificador de evento inválido."),
});

// Retorna somente a primeira mensagem de erro de cada campo.
export function getFieldErrors(schema, values) {
  const result = schema.safeParse(values);
  if (result.success) return {};

  const fieldErrors = z.flattenError(result.error).fieldErrors;
  return Object.fromEntries(
    Object.entries(fieldErrors)
      .filter(([, messages]) => messages?.length)
      .map(([field, messages]) => [field, messages[0]]),
  );
}
