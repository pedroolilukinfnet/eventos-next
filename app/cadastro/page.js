import RegisterForm from "../components/RegisterForm";
import { safeNextPath } from "@/lib/navigation";
import styles from "../components/forms.module.css";

export const metadata = {
  title: "Criar conta",
};

export default async function RegisterPage({ searchParams }) {
  const { next } = await searchParams;

  return (
    <div className="container">
      <section className={`card ${styles.formCard}`}>
        <h1 className="page-title">Criar conta</h1>
        <p className="muted">Cadastre-se para garantir ingressos e criar eventos.</p>
        <RegisterForm nextPath={safeNextPath(next)} />
      </section>
    </div>
  );
}
