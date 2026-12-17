import Link from "next/link";
import { notFound } from "next/navigation";
import TicketButton from "@/app/components/TicketButton";
import { getEventBySlug, listEventSlugs } from "@/lib/events";
import {
  formatEventDate,
  formatPrice,
  occupancyPercent,
  seatsLeft,
} from "@/lib/format";
import styles from "./event.module.css";

// SSG + ISR: as paginas dos eventos existentes sao geradas na build
// e revalidadas a cada 60 segundos (ou imediatamente via revalidatePath).
export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await listEventSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: "Evento não encontrado" };

  return {
    title: event.title,
    description: event.description.slice(0, 155),
  };
}

export default async function EventPage({ params }) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);

  if (!event) notFound();

  const occupancy = occupancyPercent(event);
  const soldOut = event.registeredCount >= event.capacity;

  return (
    <article className="container">
      <nav className={styles.breadcrumb} aria-label="Caminho">
        <Link href="/">Eventos</Link> <span aria-hidden="true">/</span> <span>{event.title}</span>
      </nav>

      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.cover}>
            {event.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={event.imageUrl} alt={event.title} className={styles.coverImage} />
            ) : (
              <span>{event.category}</span>
            )}
          </div>

          <div className={styles.badges}>
            <span className="badge">{event.category}</span>
            <span className="badge badge-muted">
              {event.modality === "online" ? "Online" : "Presencial"}
            </span>
            {event.demo && <span className="badge badge-muted">Conteúdo de demonstração</span>}
          </div>

          <h1>{event.title}</h1>

          <section className={styles.section}>
            <h2>Sobre o evento</h2>
            <p className={styles.description}>{event.description}</p>
          </section>
        </div>

        <aside className={`card ${styles.sidebar}`}>
          <dl className={styles.details}>
            <div>
              <dt>Data e hora</dt>
              <dd>{formatEventDate(event.date)}</dd>
            </div>
            <div>
              <dt>Local</dt>
              <dd>{event.location}</dd>
            </div>
            <div>
              <dt>Organizador</dt>
              <dd>{event.organizerName}</dd>
            </div>
            <div>
              <dt>Valor</dt>
              <dd>{formatPrice(event.price)}</dd>
            </div>
          </dl>

          <div className={styles.capacity}>
            <div className={styles.capacityHeader}>
              <span>
                {event.registeredCount} de {event.capacity} vagas preenchidas
              </span>
              {soldOut ? (
                <span className="badge badge-danger">Esgotado</span>
              ) : (
                <span className="muted">{seatsLeft(event)} restantes</span>
              )}
            </div>
            <div
              className={styles.progress}
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={occupancy}
              aria-label="Lotação do evento"
            >
              <span style={{ width: `${occupancy}%` }} />
            </div>
          </div>

          <TicketButton
            eventId={event.id}
            eventTitle={event.title}
            soldOut={soldOut}
          />
        </aside>
      </div>
    </article>
  );
}
