import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "./lib/session";

// Protege as rotas privadas: sem uma sessao valida, o usuario vai para /login.
// Obs.: esta e uma camada de UX. Toda API Route e Server Action privada
// tambem valida a sessao no servidor (lib/auth.js).
export async function proxy(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySessionToken(token) : null;

  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);

    const response = NextResponse.redirect(loginUrl);
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/meus-ingressos/:path*", "/organizador/:path*"],
};
