"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getFieldErrors, registerSchema } from "@/lib/validations";
import { useSession } from "./SessionProvider";
import Field from "./Field";
import styles from "./forms.module.css";

const EMPTY_VALUES = { name: "", email: "", password: "", confirmPassword: "" };

export default function RegisterForm({ nextPath }) {
  const router = useRouter();
  const { setUser } = useSession();

  const [values, setValues] = useState(EMPTY_VALUES);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  // Validacao no front-end usando o mesmo schema do back-end.
  const clientErrors = getFieldErrors(registerSchema, values);
  const errorFor = (field) => {
    if (serverFieldErrors[field]) return serverFieldErrors[field];
    return touched[field] || submitted ? clientErrors[field] : undefined;
  };

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setServerFieldErrors((current) => ({ ...current, [name]: undefined }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError("");
    setServerFieldErrors({});

    if (Object.keys(clientErrors).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();

      if (!response.ok) {
        setServerError(data.error ?? "Não foi possível criar a conta.");
        if (data.fieldErrors) {
          setServerFieldErrors(
            Object.fromEntries(
              Object.entries(data.fieldErrors).map(([field, messages]) => [field, messages[0]]),
            ),
          );
        }
        return;
      }

      setUser(data.user);
      router.replace(nextPath);
      router.refresh();
    } catch {
      setServerError("Falha de conexão. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass = (field) =>
    `${styles.input} ${errorFor(field) ? styles.inputInvalid : ""}`;

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <Field id="name" label="Nome completo" error={errorFor("name")}>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          className={inputClass("name")}
          value={values.name}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("name"))}
        />
      </Field>

      <Field id="email" label="E-mail" error={errorFor("email")}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={inputClass("email")}
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("email"))}
        />
      </Field>

      <Field
        id="password"
        label="Senha"
        error={errorFor("password")}
        hint="Mínimo de 6 caracteres."
      >
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          className={inputClass("password")}
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("password"))}
        />
      </Field>

      <Field id="confirmPassword" label="Confirmar senha" error={errorFor("confirmPassword")}>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          className={inputClass("confirmPassword")}
          value={values.confirmPassword}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("confirmPassword"))}
        />
      </Field>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Criando conta..." : "Criar conta"}
      </button>

      <p className="muted" style={{ margin: 0, textAlign: "center" }}>
        Já tem conta?{" "}
        <Link href={`/login?next=${encodeURIComponent(nextPath)}`}>Entrar</Link>
      </p>
    </form>
  );
}
