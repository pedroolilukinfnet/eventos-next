import Link from "next/link";
import { formatEventDate, formatPrice, isSoldOut, seatsLeft } from "@/lib/format";
import styles from "./EventCard.module.css";

export default function EventCard({ event }) {
  const soldOut = isSoldOut(event);

  return (
    <article className={`card ${styles.card}`}>
      <Link href={`/eventos/${event.slug}`} className={styles.media} aria-label={event.title}>
        {event.imageUrl ? (
          // URLs externas informadas pelo organizador; por isso nao usamos next/image.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.imageUrl} alt="" className={styles.image} loading="lazy" />
        ) : (
          <span className={styles.placeholder}>{event.category}</span>
        )}
      </Link>

      <div className={styles.body}>
        <div className={styles.badges}>
          <span className="badge">{event.category}</span>
          <span className="badge badge-muted">
            {event.modality === "online" ? "Online" : "Presencial"}
          </span>
          {soldOut && <span className="badge badge-danger">Esgotado</span>}
        </div>

        <h3 className={styles.title}>
          <Link href={`/eventos/${event.slug}`}>{event.title}</Link>
        </h3>

        <p className={`muted ${styles.meta}`}>{formatEventDate(event.date)}</p>
        <p className={`muted ${styles.meta}`}>{event.location}</p>

        <div className={styles.footer}>
          <strong>{formatPrice(event.price)}</strong>
          <span className="muted">
            {soldOut ? "Sem vagas" : `${seatsLeft(event)} vagas restantes`}
          </span>
        </div>
      </div>
    </article>
  );
}
