"use client";

import { useActionState, useState, startTransition } from "react";
import { createEventAction } from "@/app/actions";
import { CATEGORIES, MODALITIES } from "@/lib/constants";
import { createEventSchema, getFieldErrors } from "@/lib/validations";
import Field from "./Field";
import styles from "./forms.module.css";

const INITIAL_STATE = { message: "", errors: {} };

export default function EventForm() {
  const [state, formAction, isPending] = useActionState(createEventAction, INITIAL_STATE);
  const [clientErrors, setClientErrors] = useState({});

  // Validacao no front-end antes de chamar a Server Action.
  // A Server Action valida novamente com o mesmo schema (back-end).
  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const errors = getFieldErrors(createEventSchema, Object.fromEntries(formData));

    setClientErrors(errors);
    if (Object.keys(errors).length > 0) return;

    startTransition(() => formAction(formData));
  }

  const errorFor = (field) => clientErrors[field] ?? state.errors?.[field];
  const inputClass = (field) =>
    `${styles.input} ${errorFor(field) ? styles.inputInvalid : ""}`;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {state.message && (
        <div className="alert alert-error" role="alert">
          {state.message}
        </div>
      )}

      <div className={styles.grid}>
        <div className={styles.spanFull}>
          <Field id="title" label="Título do evento" error={errorFor("title")}>
            <input id="title" name="title" type="text" className={inputClass("title")} aria-invalid={Boolean(errorFor("title"))} />
          </Field>
        </div>

        <div className={styles.spanFull}>
          <Field id="description" label="Descrição" error={errorFor("description")}>
            <textarea id="description" name="description" className={`${styles.textarea} ${errorFor("description") ? styles.inputInvalid : ""}`} aria-invalid={Boolean(errorFor("description"))} />
          </Field>
        </div>

        <Field id="category" label="Categoria" error={errorFor("category")}>
          <select id="category" name="category" defaultValue="" className={inputClass("category")} aria-invalid={Boolean(errorFor("category"))}>
            <option value="" disabled>
              Selecione
            </option>
            {CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Field>

        <Field id="modality" label="Modalidade" error={errorFor("modality")}>
          <select id="modality" name="modality" defaultValue="" className={inputClass("modality")} aria-invalid={Boolean(errorFor("modality"))}>
            <option value="" disabled>
              Selecione
            </option>
            {MODALITIES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </Field>

        <div className={styles.spanFull}>
          <Field id="location" label="Local ou link da transmissão" error={errorFor("location")}>
            <input id="location" name="location" type="text" className={inputClass("location")} aria-invalid={Boolean(errorFor("location"))} />
          </Field>
        </div>

        <Field id="date" label="Data e hora" error={errorFor("date")}>
          <input id="date" name="date" type="datetime-local" className={inputClass("date")} aria-invalid={Boolean(errorFor("date"))} />
        </Field>

        <Field id="capacity" label="Capacidade (vagas)" error={errorFor("capacity")}>
          <input id="capacity" name="capacity" type="number" min="1" step="1" className={inputClass("capacity")} aria-invalid={Boolean(errorFor("capacity"))} />
        </Field>

        <Field id="price" label="Preço (R$)" hint="Use 0 para evento gratuito." error={errorFor("price")}>
          <input id="price" name="price" type="number" min="0" step="0.01" defaultValue="0" className={inputClass("price")} aria-invalid={Boolean(errorFor("price"))} />
        </Field>

        <Field id="imageUrl" label="Imagem de capa (opcional)" hint="URL pública começando com https://" error={errorFor("imageUrl")}>
          <input id="imageUrl" name="imageUrl" type="url" className={inputClass("imageUrl")} aria-invalid={Boolean(errorFor("imageUrl"))} />
        </Field>
      </div>

      <div className={styles.footerRow}>
        <p className="muted" style={{ margin: 0 }}>
          O evento será publicado imediatamente na lista de eventos.
        </p>
        <button type="submit" className="btn btn-primary" disabled={isPending}>
          {isPending ? "Publicando..." : "Publicar evento"}
        </button>
      </div>
    </form>
  );
}
