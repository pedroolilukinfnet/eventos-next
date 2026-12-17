"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { createEvent } from "@/lib/events";
import { createEventSchema, getFieldErrors } from "@/lib/validations";

// Server Action protegida: somente usuarios autenticados podem criar eventos.
export async function createEventAction(prevState, formData) {
  const user = await getCurrentUser();
  if (!user) {
    return { message: "Faça login para criar eventos.", errors: {} };
  }

  const values = Object.fromEntries(formData);
  const parsed = createEventSchema.safeParse(values);

  if (!parsed.success) {
    return {
      message: "Revise os campos destacados.",
      errors: getFieldErrors(createEventSchema, values),
    };
  }

  const slug = await createEvent({
    ...parsed.data,
    organizerId: user.userId,
    organizerName: user.name,
  });

  revalidatePath("/");

  // redirect() lanca uma excecao interna do Next.js: deve ficar fora de try/catch.
  redirect(`/eventos/${slug}`);
}
