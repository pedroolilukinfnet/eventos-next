import LoginForm from "../components/LoginForm";
import { safeNextPath } from "@/lib/navigation";
import styles from "../components/forms.module.css";

export const metadata = {
  title: "Entrar",
};

export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;

  return (
    <div className="container">
      <section className={`card ${styles.formCard}`}>
        <h1 className="page-title">Entrar</h1>
        <p className="muted">Acesse sua conta para gerenciar seus ingressos.</p>
        <LoginForm nextPath={safeNextPath(next)} />
      </section>
    </div>
  );
}
