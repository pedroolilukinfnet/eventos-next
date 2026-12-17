// Evita open redirect: aceita apenas caminhos internos (ex: /meus-ingressos).
export function safeNextPath(value) {
  if (typeof value !== "string") return "/";
  if (!value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}
