"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { formatEventDate } from "@/lib/format";
import styles from "../components/dashboard.module.css";

export default function TicketCard({ ticket }) {
  const router = useRouter();
  const [status, setStatus] = useState(ticket.status);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const cancelled = status !== "confirmed";

  async function handleCancel() {
    if (!window.confirm("Deseja cancelar esta inscrição? A vaga será liberada.")) return;

    setBusy(true);
    setError("");
    try {
      const response = await fetch(`/api/tickets/${encodeURIComponent(ticket.id)}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error ?? "Não foi possível cancelar o ingresso.");
        return;
      }

      setStatus("cancelled");
      router.refresh();
    } catch {
      setError("Falha de conexão. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className={`card ${styles.ticket} ${cancelled ? styles.cancelledNote : ""}`}>
      <div className={styles.qrBox} aria-label={`QR Code do ingresso ${ticket.code}`}>
        <QRCodeSVG value={ticket.code} size={150} level="M" marginSize={0} />
        <span className={styles.qrCode}>{ticket.code}</span>
      </div>

      <div className={styles.ticketInfo}>
        <div>
          {cancelled ? (
            <span className="badge badge-danger">Cancelado</span>
          ) : (
            <span className="badge badge-success">Confirmado</span>
          )}
        </div>
        <h3>
          <Link href={`/eventos/${ticket.eventSlug}`}>{ticket.eventTitle}</Link>
        </h3>
        <p className="muted" style={{ margin: 0 }}>
          {formatEventDate(ticket.eventDate)}
        </p>
        <p className="muted" style={{ margin: 0 }}>
          Participante: {ticket.userName}
        </p>

        {error && (
          <div className="alert alert-error" role="alert" style={{ margin: 0 }}>
            {error}
          </div>
        )}

        {!cancelled && (
          <div className={styles.ticketActions}>
            <button type="button" className="btn btn-danger" onClick={handleCancel} disabled={busy}>
              {busy ? "Cancelando..." : "Cancelar inscrição"}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
