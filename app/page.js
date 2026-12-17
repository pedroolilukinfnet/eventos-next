import Link from "next/link";
import EventExplorer from "./components/EventExplorer";
import { listEvents } from "@/lib/events";
import { CATEGORIES } from "@/lib/constants";
import styles from "./page.module.css";

// ISR: a pagina e gerada na build e revalidada no maximo a cada 60 segundos.
export const revalidate = 60;

export const metadata = {
  title: "Eventos",
  description: "Lista de eventos disponiveis para inscricao.",
};

export default async function HomePage() {
  const events = await listEvents();

  return (
    <>
      <section className={styles.hero}>
        <div className="container">
          <p className={styles.kicker}>Eventos, workshops e encontros</p>
          <h1>Encontre o próximo evento e garanta seu ingresso</h1>
          <p className={styles.lead}>
            Explore eventos online e presenciais, veja a lotação em tempo real e
            acompanhe seus ingressos em um só lugar.
          </p>
          <Link href="#eventos" className="btn btn-primary">
            Ver eventos
          </Link>
        </div>
      </section>

      <section id="eventos" className={`container ${styles.list}`}>
        <h2>Próximos eventos</h2>
        <EventExplorer events={events} categories={CATEGORIES} />
      </section>
    </>
  );
}
