import { randomBytes } from "node:crypto";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  runTransaction,
  where,
} from "firebase/firestore";
import { getDb } from "./firebase";
import { HttpError } from "./http";

// ID determinístico: garante no máximo um ingresso por usuário e evento.
export function ticketIdFor(eventId, userId) {
  return `${eventId}_${userId}`;
}

function generateTicketCode() {
  return `EVT-${randomBytes(3).toString("hex").toUpperCase()}`;
}

function toTicket(snapshot) {
  return { id: snapshot.id, ...snapshot.data() };
}

export async function getUserTicket(eventId, userId) {
  const snapshot = await getDoc(doc(getDb(), "tickets", ticketIdFor(eventId, userId)));
  return snapshot.exists() ? toTicket(snapshot) : null;
}

export async function listTicketsByUser(userId) {
  const snapshot = await getDocs(
    query(collection(getDb(), "tickets"), where("userId", "==", userId)),
  );
  return snapshot.docs
    .map(toTicket)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

// Inscricao atomica: verifica ingresso existente e lotacao dentro da mesma transacao.
export async function registerTicket({ eventId, user }) {
  const db = getDb();
  const eventRef = doc(db, "events", eventId);
  const ticketRef = doc(db, "tickets", ticketIdFor(eventId, user.userId));

  return runTransaction(db, async (tx) => {
    const [eventSnapshot, ticketSnapshot] = await Promise.all([
      tx.get(eventRef),
      tx.get(ticketRef),
    ]);

    if (!eventSnapshot.exists()) {
      throw new HttpError(404, "Evento não encontrado.");
    }

    if (ticketSnapshot.exists() && ticketSnapshot.data().status === "confirmed") {
      throw new HttpError(409, "Você já possui ingresso para este evento.");
    }

    const event = eventSnapshot.data();
    if (event.registeredCount >= event.capacity) {
      throw new HttpError(409, "Este evento está esgotado.");
    }

    const ticket = {
      code: generateTicketCode(),
      eventId,
      eventSlug: eventId,
      eventTitle: event.title,
      eventDate: event.date,
      userId: user.userId,
      userName: user.name,
      userEmail: user.email,
      status: "confirmed",
      createdAt: new Date().toISOString(),
    };

    tx.update(eventRef, { registeredCount: event.registeredCount + 1 });
    tx.set(ticketRef, ticket);

    return { id: ticketRef.id, ...ticket };
  });
}

// Cancelamento atomico: libera a vaga do evento e marca o ingresso como cancelado.
export async function cancelTicket({ ticketId, userId }) {
  const db = getDb();
  const ticketRef = doc(db, "tickets", ticketId);

  return runTransaction(db, async (tx) => {
    const ticketSnapshot = await tx.get(ticketRef);
    if (!ticketSnapshot.exists()) {
      throw new HttpError(404, "Ingresso não encontrado.");
    }

    const ticket = ticketSnapshot.data();
    if (ticket.userId !== userId) {
      throw new HttpError(403, "Você não pode cancelar este ingresso.");
    }

    if (ticket.status !== "confirmed") {
      throw new HttpError(409, "Este ingresso já foi cancelado.");
    }

    const eventRef = doc(db, "events", ticket.eventId);
    const eventSnapshot = await tx.get(eventRef);

    tx.update(ticketRef, {
      status: "cancelled",
      cancelledAt: new Date().toISOString(),
    });

    if (eventSnapshot.exists()) {
      const event = eventSnapshot.data();
      tx.update(eventRef, {
        registeredCount: Math.max(event.registeredCount - 1, 0),
      });
    }

    return { eventId: ticket.eventId };
  });
}
