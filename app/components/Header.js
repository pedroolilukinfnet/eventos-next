"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSession } from "./SessionProvider";
import styles from "./Header.module.css";

export default function Header() {
  const { user, loading, logout } = useSession();
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const closeMenu = () => setOpen(false);

  async function handleLogout() {
    await logout();
    closeMenu();
    router.push("/");
    router.refresh();
  }

  return (
    <header className={styles.header}>
      <div className={`container ${styles.inner}`}>
        <Link href="/" className={styles.brand} onClick={closeMenu}>
          Eventos<span>+</span>
        </Link>

        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Fechar" : "Menu"}
        </button>

        <nav id="site-nav" className={`${styles.nav} ${open ? styles.navOpen : ""}`}>
          <Link href="/" className={styles.link} onClick={closeMenu}>
            Eventos
          </Link>

          {user && (
            <>
              <Link href="/meus-ingressos" className={styles.link} onClick={closeMenu}>
                Meus ingressos
              </Link>
              <Link href="/organizador" className={styles.link} onClick={closeMenu}>
                Organizador
              </Link>
              <Link href="/organizador/novo" className={styles.link} onClick={closeMenu}>
                Criar evento
              </Link>
            </>
          )}

          <div className={styles.authArea}>
            {loading ? null : user ? (
              <>
                <span className={styles.greeting}>Olá, {user.name.split(" ")[0]}</span>
                <button type="button" className="btn btn-ghost" onClick={handleLogout}>
                  Sair
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn btn-ghost" onClick={closeMenu}>
                  Entrar
                </Link>
                <Link href="/cadastro" className="btn btn-primary" onClick={closeMenu}>
                  Criar conta
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
