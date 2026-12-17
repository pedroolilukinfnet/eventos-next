import EventForm from "@/app/components/EventForm";
import styles from "@/app/components/forms.module.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Criar evento",
};

// Rota protegida pelo proxy.js; a Server Action tambem valida a sessao.
export default function NewEventPage() {
  return (
    <div className="container">
      <section className={`card ${styles.formCardWide}`}>
        <h1 className="page-title">Criar evento</h1>
        <p className="muted">Preencha as informações para publicar um novo evento.</p>
        <EventForm />
      </section>
    </div>
  );
}
