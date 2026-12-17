import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { getDb } from "./firebase";
import { randomBytes } from "node:crypto";

// Os documentos de eventos usam o slug como ID. Assim, a rota /eventos/[slug]
// consulta o documento diretamente, sem precisar de indices compostos.
const SLUG_PATTERN = /^[a-z0-9-]+$/;

function toEvent(snapshot) {
  return { id: snapshot.id, ...snapshot.data() };
}

function byDate(a, b) {
  return new Date(a.date) - new Date(b.date);
}

export async function listEvents() {
  const snapshot = await getDocs(collection(getDb(), "events"));
  return snapshot.docs.map(toEvent).sort(byDate);
}

export async function listEventSlugs() {
  const snapshot = await getDocs(collection(getDb(), "events"));
  return snapshot.docs.map((item) => item.id);
}

export async function getEventBySlug(slug) {
  if (!SLUG_PATTERN.test(slug)) return null;

  const snapshot = await getDoc(doc(getDb(), "events", slug));
  return snapshot.exists() ? toEvent(snapshot) : null;
}

export async function listEventsByOrganizer(organizerId) {
  const snapshot = await getDocs(
    query(collection(getDb(), "events"), where("organizerId", "==", organizerId)),
  );
  return snapshot.docs.map(toEvent).sort(byDate);
}

export function slugify(text) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

async function generateUniqueSlug(title) {
  const db = getDb();
  const base = slugify(title) || "evento";

  for (let attempt = 0; attempt < 5; attempt++) {
    const candidate = `${base}-${randomBytes(2).toString("hex")}`;
    const snapshot = await getDoc(doc(db, "events", candidate));
    if (!snapshot.exists()) return candidate;
  }

  throw new Error("Não foi possível gerar um identificador unico para o evento.");
}

export async function createEvent(input) {
  const slug = await generateUniqueSlug(input.title);

  const event = {
    slug,
    title: input.title,
    description: input.description,
    category: input.category,
    modality: input.modality,
    location: input.location,
    date: new Date(input.date).toISOString(),
    price: input.price,
    capacity: input.capacity,
    registeredCount: 0,
    imageUrl: input.imageUrl || "",
    organizerId: input.organizerId,
    organizerName: input.organizerName,
    demo: false,
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(getDb(), "events", slug), event);
  return slug;
}
