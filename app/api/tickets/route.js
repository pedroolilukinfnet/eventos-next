import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { getUserTicket, registerTicket } from "@/lib/tickets";
import { getFieldErrors, ticketRequestSchema } from "@/lib/validations";

const UNAUTHORIZED = { error: "Faça login para garantir seu ingresso." };


// Garante o ingresso do usuario logado para um evento.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(UNAUTHORIZED, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = ticketRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Dados inválidos.",
        fieldErrors: getFieldErrors(ticketRequestSchema, body ?? {}),
      },
      { status: 400 },
    );
  }

  try {
    const ticket = await registerTicket({ eventId: parsed.data.eventId, user });

    // Atualiza as paginas ISR que mostram a lotacao.
    revalidatePath("/");
    revalidatePath(`/eventos/${parsed.data.eventId}`);

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}

// Retorna o ingresso do usuario logado para um evento (ou null).
export async function GET(request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json(UNAUTHORIZED, { status: 401 });

  const eventId = request.nextUrl.searchParams.get("eventId") ?? "";
  const parsed = ticketRequestSchema.safeParse({ eventId });
  if (!parsed.success) {
    return NextResponse.json({ error: "Evento inválido." }, { status: 400 });
  }

  try {
    const ticket = await getUserTicket(eventId, user.userId);
    return NextResponse.json({ ticket });
  } catch (error) {
    return errorResponse(error);
  }
}
