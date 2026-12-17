import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { listEventsByOrganizer } from "@/lib/events";
import { formatEventDate, formatPrice, occupancyPercent } from "@/lib/format";
import styles from "@/app/components/dashboard.module.css";

// SSR: os dados sao buscados a cada requisicao, para mostrar a inscricao atual.
export const dynamic = "force-dynamic";

export const metadata = {
  title: "Painel do organizador",
};

export default async function OrganizerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/organizador");

  const events = await listEventsByOrganizer(user.userId);
  const totalRegistrations = events.reduce((sum, event) => sum + event.registeredCount, 0);

  return (
    <div className="container">
      <header className={styles.header}>
        <div>
          <h1 className="page-title">Painel do organizador</h1>
          <p className="muted">Acompanhe seus eventos e a quantidade de inscritos.</p>
        </div>
        <Link href="/organizador/novo" className="btn btn-primary">
          Criar evento
        </Link>
      </header>

      <div className={styles.stats}>
        <div className={`card ${styles.stat}`}>
          <span className="muted">Eventos criados</span>
          <strong>{events.length}</strong>
        </div>
        <div className={`card ${styles.stat}`}>
          <span className="muted">Inscritos no total</span>
          <strong>{totalRegistrations}</strong>
        </div>
      </div>

      {events.length === 0 ? (
        <div className={`card ${styles.empty}`}>
          <h2>Você ainda não criou eventos</h2>
          <p className="muted">Crie seu primeiro evento e ele aparecerá aqui.</p>
          <Link href="/organizador/novo" className="btn btn-primary">
            Criar primeiro evento
          </Link>
        </div>
      ) : (
        <ul className={styles.list}>
          {events.map((event) => (
            <li key={event.id} className={`card ${styles.item}`}>
              <div className={styles.itemMain}>
                <h3>
                  <Link href={`/eventos/${event.slug}`}>{event.title}</Link>
                </h3>
                <p className="muted">
                  {formatEventDate(event.date)} · {event.modality === "online" ? "Online" : "Presencial"} ·{" "}
                  {formatPrice(event.price)}
                </p>
              </div>
              <div className={styles.itemStats}>
                <span>
                  <strong>{event.registeredCount}</strong> / {event.capacity} inscritos
                </span>
                <div className={styles.progress} aria-hidden="true">
                  <span style={{ width: `${occupancyPercent(event)}%` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
