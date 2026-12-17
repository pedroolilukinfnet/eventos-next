"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "./SessionProvider";
import styles from "./TicketButton.module.css";

// Estado da inscricao do usuario logado neste evento.
export default function TicketButton({ eventId, eventTitle, soldOut }) {
  const { user, loading: sessionLoading } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // Estado do ingresso guardado com a chave (usuario:evento) a que pertence.
  // Assim, um resultado antigo nunca aparece para outro usuario ou evento.
  const [ticketState, setTicketState] = useState({ key: null, ticket: null });
  const stateKey = user ? `${user.userId}:${eventId}` : null;
  const ticketLoading = Boolean(stateKey) && ticketState.key !== stateKey;
  const ticket = stateKey && ticketState.key === stateKey ? ticketState.ticket : null;

  function setTicket(value) {
    setTicketState({ key: stateKey, ticket: value });
  }

  useEffect(() => {
    if (!user) return;

    let active = true;
    const key = `${user.userId}:${eventId}`;

    fetch(`/api/tickets?eventId=${encodeURIComponent(eventId)}`, { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { ticket: null }))
      .then((data) => {
        if (active) setTicketState({ key, ticket: data.ticket ?? null });
      })
      .catch(() => {
        if (active) setTicketState({ key, ticket: null });
      });

    return () => {
      active = false;
    };
  }, [user, eventId]);

  async function requestTicket() {
    setBusy(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch("/api/tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventId }),
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Não foi possível garantir o ingresso." });
        return;
      }

      setTicket(data.ticket);
      setMessage({ type: "success", text: `Ingresso garantido para ${eventTitle}!` });
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Falha de conexão. Tente novamente." });
    } finally {
      setBusy(false);
    }
  }

  async function cancelTicket() {
    if (!ticket) return;
    setBusy(true);
    setMessage({ type: "", text: "" });

    try {
      const response = await fetch(`/api/tickets/${encodeURIComponent(ticket.id)}`, {
        method: "DELETE",
      });
      const data = await response.json();

      if (!response.ok) {
        setMessage({ type: "error", text: data.error ?? "Não foi possível cancelar a inscrição." });
        return;
      }

      setTicket(null);
      setMessage({ type: "success", text: "Inscrição cancelada. A vaga foi liberada." });
      router.refresh();
    } catch {
      setMessage({ type: "error", text: "Falha de conexão. Tente novamente." });
    } finally {
      setBusy(false);
    }
  }

  const feedback = message.text && (
    <div className={`alert ${message.type === "error" ? "alert-error" : "alert-success"}`} role="status">
      {message.text}
    </div>
  );

  if (sessionLoading) {
    return <button type="button" className="btn btn-primary btn-block" disabled>Carregando...</button>;
  }

  if (!user) {
    return (
      <div className={styles.wrapper}>
        <Link
          href={`/login?next=${encodeURIComponent(pathname)}`}
          className="btn btn-primary btn-block"
        >
          Entre para garantir seu ingresso
        </Link>
        {feedback}
      </div>
    );
  }

  if (ticketLoading) {
    return <button type="button" className="btn btn-primary btn-block" disabled>Verificando inscrição...</button>;
  }

  if (ticket && ticket.status === "confirmed") {
    return (
      <div className={styles.wrapper}>
        <p className={styles.confirmed}>
          <span className="badge badge-success">Inscrição confirmada</span>
          <span className="muted">Código: {ticket.code}</span>
        </p>
        <Link href="/meus-ingressos" className="btn btn-ghost btn-block">
          Ver meus ingressos
        </Link>
        <button type="button" className="btn btn-danger btn-block" onClick={cancelTicket} disabled={busy}>
          {busy ? "Cancelando..." : "Cancelar inscrição"}
        </button>
        {feedback}
      </div>
    );
  }

  if (soldOut) {
    return (
      <div className={styles.wrapper}>
        <button type="button" className="btn btn-ghost btn-block" disabled>
          Evento esgotado
        </button>
        {feedback}
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <button type="button" className="btn btn-primary btn-block" onClick={requestTicket} disabled={busy}>
        {busy ? "Garantindo..." : "Garantir ingresso"}
      </button>
      {feedback}
    </div>
  );
}
