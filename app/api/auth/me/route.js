import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

// Endpoint protegido: retorna o usuario autenticado ou 401.
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  return NextResponse.json({ user });
}
