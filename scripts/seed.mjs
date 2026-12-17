// Popula o Firestore com eventos FICTICIOS de demonstracao.
// Uso: npm run seed   (usa as variaveis do arquivo .env.local)
import { initializeApp } from "firebase/app";
import { doc, getFirestore, setDoc } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!config.projectId || !config.apiKey) {
  console.error("Configure as variaveis NEXT_PUBLIC_FIREBASE_* no .env.local antes do seed.");
  process.exit(1);
}

const db = getFirestore(initializeApp(config));
const DEMO_NOTE = "Evento fictício de demonstração. ";

const events = [
  {
    slug: "workshop-nextjs-app-router",
    title: "Workshop: Next.js com App Router",
    description: "Aprenda a estruturar um projeto com rotas dinâmicas, Server Components e Server Actions na prática.",
    category: "Tecnologia",
    modality: "online",
    location: "Transmissão ao vivo (link enviado por e-mail)",
    date: "2027-02-10T19:00:00-03:00",
    price: 0,
    capacity: 50,
  },
  {
    slug: "meetup-design-de-produtos",
    title: "Meetup de Design de Produtos",
    description: "Troca de experiências sobre pesquisa com usuários, prototipação e design systems em times ágeis.",
    category: "Design",
    modality: "presencial",
    location: "Espaço Criativo Centro, São Paulo - SP",
    date: "2027-03-05T18:30:00-03:00",
    price: 45,
    capacity: 30,
  },
  {
    slug: "fundamentos-de-firestore",
    title: "Fundamentos de Firestore para Aplicações Web",
    description: "Modelagem de coleções, consultas e transações com o Firestore em uma aplicação Next.js.",
    category: "Educação",
    modality: "online",
    location: "Plataforma online (acesso após inscrição)",
    date: "2027-03-20T20:00:00-03:00",
    price: 0,
    capacity: 100,
  },
  {
    slug: "encontro-de-startups-locais",
    title: "Encontro de Startups Locais",
    description: "Rodadas de apresentação de startups da região e networking com investidores e mentores.",
    category: "Negócios",
    modality: "presencial",
    location: "Hub de Inovação, Campinas - SP",
    date: "2027-04-12T09:00:00-03:00",
    price: 120,
    capacity: 80,
  },
  {
    slug: "noite-de-jazz-acustico",
    title: "Noite de Jazz Acústico",
    description: "Apresentação de trios de jazz com repertório autoral e clássicos do gênero, com entrada limitada.",
    category: "Música",
    modality: "presencial",
    location: "Casa de Shows Vila Mariana, São Paulo - SP",
    date: "2027-05-01T21:00:00-03:00",
    price: 80,
    capacity: 40,
  },
  {
    slug: "oficina-de-javascript-moderno",
    title: "Oficina de JavaScript Moderno",
    description: "Oficina prática sobre módulos ES, async/await, promises e boas práticas de código.",
    category: "Tecnologia",
    modality: "presencial",
    location: "Laboratório de Informática, Belo Horizonte - MG",
    date: "2027-05-22T14:00:00-03:00",
    price: 0,
    capacity: 20,
  },
];

for (const event of events) {
  const data = {
    ...event,
    description: DEMO_NOTE + event.description,
    imageUrl: "",
    registeredCount: 0,
    organizerId: "seed-demo",
    organizerName: "Equipe Eventos+ (demo)",
    demo: true,
    createdAt: new Date().toISOString(),
  };

  await setDoc(doc(db, "events", event.slug), data);
  console.log(`Evento criado: ${event.slug}`);
}

console.log(`Seed concluido: ${events.length} eventos fictícios.`);
process.exit(0);
