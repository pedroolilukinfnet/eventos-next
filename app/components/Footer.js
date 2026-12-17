import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <p className={styles.text}>
          Eventos+ · Projeto acadêmico de Next.js (App Router, Firestore e API Routes).
        </p>
        <nav className={styles.links} aria-label="Rodapé">
          <Link href="/">Eventos</Link>
          <Link href="/cadastro">Criar conta</Link>
          <Link href="/login">Entrar</Link>
        </nav>
      </div>
    </footer>
  );
}
