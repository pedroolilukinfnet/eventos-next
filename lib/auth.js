import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "./session";

// Le o cookie de sessao no servidor (Server Components, Route Handlers e Server Actions).
// Usar este helper torna a rota dinamica, portanto nao o chame no layout raiz
// nem em paginas que precisam ser estaticas (ISR/SSG).
export async function getCurrentUser() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}
