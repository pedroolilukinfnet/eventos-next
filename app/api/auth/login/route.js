import { NextResponse } from "next/server";
import { getFieldErrors, loginSchema } from "@/lib/validations";
import { authenticateUser } from "@/lib/users";
import { createSessionToken, sessionCookieOptions, SESSION_COOKIE } from "@/lib/session";
import { errorResponse } from "@/lib/http";

export async function POST(request) {
  const body = await request.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Requisição inválida." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Revise os campos destacados.",
        fieldErrors: getFieldErrors(loginSchema, body),
      },
      { status: 400 },
    );
  }

  try {
    const user = await authenticateUser(parsed.data);
    const token = await createSessionToken(user);

    const response = NextResponse.json({ user });
    response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions);
    return response;
  } catch (error) {
    return errorResponse(error);
  }
}
