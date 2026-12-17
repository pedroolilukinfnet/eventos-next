import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { errorResponse } from "@/lib/http";
import { cancelTicket } from "@/lib/tickets";

// Cancela um ingresso. Somente o dono do ingresso pode cancela-lo (autorizacao).
export async function DELETE(request, { params }) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Faça login para continuar." }, { status: 401 });
  }

  const { id } = await params;

  try {
    const { eventId } = await cancelTicket({ ticketId: id, userId: user.userId });

    revalidatePath("/");
    revalidatePath(`/eventos/${eventId}`);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
