import "./globals.css";
import Header from "./components/Header";
import Footer from "./components/Footer";
import { SessionProvider } from "./components/SessionProvider";

// Atencao: este layout NAO le cookies, para que as paginas publicas
// continuem estaticas (SSG/ISR). A sessao e lida no cliente pelo SessionProvider.
export const metadata = {
  title: {
    default: "Eventos+ | Plataforma de eventos e ingressos",
    template: "%s | Eventos+",
  },
  description: "Descubra eventos, garanta seu ingresso e gerencie suas inscrições.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>
        <SessionProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
