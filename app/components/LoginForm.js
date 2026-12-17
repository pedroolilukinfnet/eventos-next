"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getFieldErrors, loginSchema } from "@/lib/validations";
import { useSession } from "./SessionProvider";
import Field from "./Field";
import styles from "./forms.module.css";

export default function LoginForm({ nextPath }) {
  const router = useRouter();
  const { setUser } = useSession();

  const [values, setValues] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState("");

  // Validacao no front-end usando o mesmo schema do back-end.
  const errors = getFieldErrors(loginSchema, values);
  const errorFor = (field) => (touched[field] || submitted ? errors[field] : undefined);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleBlur(event) {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    setServerError("");

    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await response.json();

      if (!response.ok) {
        setServerError(data.error ?? "Não foi possível entrar.");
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

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          {serverError}
        </div>
      )}

      <Field id="email" label="E-mail" error={errorFor("email")}>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          className={`${styles.input} ${errorFor("email") ? styles.inputInvalid : ""}`}
          value={values.email}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("email"))}
        />
      </Field>

      <Field id="password" label="Senha" error={errorFor("password")}>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          className={`${styles.input} ${errorFor("password") ? styles.inputInvalid : ""}`}
          value={values.password}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(errorFor("password"))}
        />
      </Field>

      <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
        {loading ? "Entrando..." : "Entrar"}
      </button>

      <p className="muted" style={{ margin: 0, textAlign: "center" }}>
        Ainda não tem conta?{" "}
        <Link href={`/cadastro?next=${encodeURIComponent(nextPath)}`}>Criar conta</Link>
      </p>
    </form>
  );
}
