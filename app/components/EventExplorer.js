"use client";

import { useMemo, useState } from "react";
import EventCard from "./EventCard";
import { isSoldOut } from "@/lib/format";
import styles from "./EventExplorer.module.css";

// Filtros executados no cliente: a Home continua estatica (ISR),
// sem depender de searchParams na requisicao.
export default function EventExplorer({ events, categories }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [modality, setModality] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return events.filter((event) => {
      if (category && event.category !== category) return false;
      if (modality && event.modality !== modality) return false;
      if (onlyAvailable && isSoldOut(event)) return false;

      if (!term) return true;
      return [event.title, event.description, event.location, event.organizerName]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(term));
    });
  }, [events, search, category, modality, onlyAvailable]);

  return (
    <div>
      <form className={styles.filters} role="search" onSubmit={(event) => event.preventDefault()}>
        <div className={styles.searchField}>
          <label htmlFor="event-search" className="sr-only">
            Buscar eventos
          </label>
          <input
            id="event-search"
            type="search"
            placeholder="Buscar por título, local ou organizador"
            className={styles.input}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <label className={styles.select}>
          <span className="sr-only">Categoria</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Todas as categorias</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>

        <label className={styles.select}>
          <span className="sr-only">Modalidade</span>
          <select value={modality} onChange={(event) => setModality(event.target.value)}>
            <option value="">Online e presencial</option>
            <option value="online">Online</option>
            <option value="presencial">Presencial</option>
          </select>
        </label>

        <label className={styles.checkbox}>
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(event) => setOnlyAvailable(event.target.checked)}
          />
          Somente com vagas
        </label>
      </form>

      <p className="muted" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "evento encontrado" : "eventos encontrados"}
      </p>

      {filtered.length > 0 ? (
        <div className={styles.grid}>
          {filtered.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      ) : (
        <div className={`card ${styles.empty}`}>
          <h3>Nenhum evento corresponde à busca</h3>
          <p className="muted">Ajuste os filtros ou limpe a busca para ver outras opções.</p>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setSearch("");
              setCategory("");
              setModality("");
              setOnlyAvailable(false);
            }}
          >
            Limpar filtros
          </button>
        </div>
      )}
    </div>
  );
}
