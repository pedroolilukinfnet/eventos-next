import Link from "next/link";

export const metadata = {
  title: "Página não encontrada",
};

export default function NotFound() {
  return (
    <div className="container" style={{ padding: "4rem 0", textAlign: "center" }}>
      <p className="muted" style={{ fontWeight: 700, letterSpacing: "0.08em" }}>
        ERRO 404
      </p>
      <h1>Não encontramos esta página</h1>
      <p className="muted">O evento ou endereço que você procura pode ter sido removido.</p>
      <Link href="/" className="btn btn-primary">
        Voltar para os eventos
      </Link>
    </div>
  );
}
