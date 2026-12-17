import Link from "next/link";
import { redirect } from "next/navigation";
import TicketCard from "@/app/components/TicketCard";
import { getCurrentUser } from "@/lib/auth";
import { listTicketsByUser } from "@/lib/tickets";
import styles from "@/app/components/dashboard.module.css";

// SSR: a lista de ingressos e buscada a cada requisicao, para o usuario logado.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Meus ingressos",
};

export default async function MyTicketsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/meus-ingressos");

  const tickets = await listTicketsByUser(user.userId);

  return (
    <div className="container">
      <header className={styles.header}>
        <div>
          <h1 className="page-title">Meus ingressos</h1>
          <p className="muted">Apresente o QR Code na entrada do evento.</p>
        </div>
      </header>

      {tickets.length === 0 ? (
        <div className={`card ${styles.empty}`}>
          <h2>Você ainda não tem ingressos</h2>
          <p className="muted">Explore os eventos disponíveis e garanta sua vaga.</p>
          <Link href="/" className="btn btn-primary">
            Ver eventos
          </Link>
        </div>
      ) : (
        <section className={styles.tickets}>
          {tickets.map((ticket) => (
            <TicketCard key={ticket.id} ticket={ticket} />
          ))}
        </section>
      )}
    </div>
  );
}
