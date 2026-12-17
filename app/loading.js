import styles from "./loading.module.css";

// Skeleton exibido enquanto a rota (SSR ou dados do Firestore) e carregada.
export default function Loading() {
  return (
    <div className="container" aria-busy="true" aria-label="Carregando">
      <div className={styles.header}>
        <div className={styles.block} style={{ width: "30%", height: 14 }} />
        <div className={styles.block} style={{ width: "70%", height: 34, marginTop: 12 }} />
      </div>
      <div className={styles.grid}>
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className={`card ${styles.card}`}>
            <div className={`${styles.block} ${styles.media}`} />
            <div className={styles.body}>
              <div className={styles.block} style={{ width: "40%", height: 16 }} />
              <div className={styles.block} style={{ width: "85%", height: 22 }} />
              <div className={styles.block} style={{ width: "60%", height: 14 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
