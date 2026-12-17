# Eventos+ · Plataforma de Eventos e Ingressos

Aplicação web de eventos e ingressos (estilo Sympla simplificado) desenvolvida com **Next.js (App Router)**, **React**, **JavaScript**, **CSS Modules** e **Firebase Firestore**.

## Requisitos atendidos

| Requisito | Onde está |
| :--- | :--- |
| Rota principal (Home `/`) | `app/page.js` |
| Rotas dinâmicas | `app/eventos/[slug]/page.js` |
| Formulário de criação de usuário | `app/cadastro/page.js` + `app/components/RegisterForm.js` |
| Formulário de login | `app/login/page.js` + `app/components/LoginForm.js` |
| Formulário extra (criação de evento) | `app/organizador/novo/page.js` + `app/components/EventForm.js` |
| Sessão, autenticação e logout | `lib/session.js`, `lib/auth.js`, `app/api/auth/*` |
| API Routes protegidas por autenticação | `app/api/tickets/*`, `app/api/auth/me` |
| Server Action | `app/actions.js` (`createEventAction`) |
| SSG / ISR | `app/eventos/[slug]/page.js` (`generateStaticParams` + `revalidate`), `app/page.js` (`revalidate = 60`) |
| SSR | `app/meus-ingressos/page.js`, `app/organizador/page.js` (`dynamic = "force-dynamic"`) |
| Navegação com `next/link` | `app/components/Header.js`, `Footer.js`, cards e páginas |
| Layout e componentes | `app/layout.js` e `app/components/*` |
| Design responsivo | CSS Modules com media queries (mobile-first) |
| Validação front-end e back-end | `lib/validations.js` (Zod) usado nos formulários e nas API Routes / Server Actions |
| Banco de dados | Firebase Firestore (`lib/firebase.js`) |
| Loading e 404 | `app/loading.js`, `app/not-found.js` |

## Funcionalidades

- **Público:** listagem de eventos com busca e filtros (categoria, modalidade, somente com vagas), página de detalhes com lotação em barra de progresso.
- **Visitante:** cria conta, faz login e logout. Rotas privadas redirecionam para o login.
- **Participante (logado):** garante ingresso (transação no Firestore, sem exceder a lotação e sem duplicar inscrições), vê os ingressos com QR Code e cancela a inscrição.
- **Organizador (logado):** cria eventos com formulário validado e acompanha o número de inscritos no painel.

## Arquitetura

```text
app/
├── layout.js                  Layout global (Header, Footer, SessionProvider)
├── page.js                    Home (ISR)
├── actions.js                 Server Action: createEventAction (protegida)
├── eventos/[slug]/page.js     Detalhes do evento (SSG + ISR)
├── login/ cadastro/           Formularios de autenticacao
├── meus-ingressos/page.js     Area do participante (SSR, protegida)
├── organizador/               Painel do organizador (SSR, protegido) e novo evento
├── api/
│   ├── auth/register|login|logout|me/route.js
│   └── tickets/route.js, tickets/[id]/route.js   (protegidas)
└── components/                Header, Footer, EventCard, TicketCard, forms...
lib/
├── firebase.js                Inicializacao do Firestore
├── validations.js             Schemas Zod (front + back)
├── session.js                 JWT (jose) e configuracao do cookie HttpOnly
├── auth.js                    getCurrentUser() para o servidor
├── password.js                Hash de senhas (bcryptjs)
├── users.js / events.js / tickets.js   Acesso ao Firestore
proxy.js                       Protecao das rotas privadas (antigo middleware)
scripts/seed.mjs               Eventos ficticios de demonstracao
```

### Modelo de dados (Firestore)

- **`users/{sha256(email)}`**: `name`, `email`, `passwordHash`, `createdAt`. O ID e derivado do e-mail, garantindo unicidade atomica.
- **`events/{slug}`**: `title`, `description`, `category`, `modality`, `location`, `date`, `price`, `capacity`, `registeredCount`, `imageUrl`, `organizerId`, `organizerName`, `demo`, `createdAt`.
- **`tickets/{eventId}_{userId}`**: `code`, `eventId`, `eventSlug`, `eventTitle`, `eventDate`, `userId`, `userName`, `userEmail`, `status` (`confirmed` ou `cancelled`), `createdAt`.

O ID determinístico do ingresso garante no máximo um ingresso ativo por usuário e evento.

### Regras de negócio e segurança

- Senhas armazenadas somente como hash (`bcryptjs`, 10 rounds).
- Sessão em JWT assinado (HS256, expira em 7 dias) guardado em cookie `HttpOnly`, `SameSite=Lax` e `Secure` em produção.
- `proxy.js` bloqueia `/meus-ingressos` e `/organizador/*` sem sessão válida. Cada API Route e Server Action privada valida a sessão novamente no servidor.
- Cancelamento só pode ser feito pelo dono do ingresso (autorização, não apenas autenticação), com resposta `403` caso contrário.
- Inscrição e cancelamento usam `runTransaction`, então a lotação do evento nunca fica inconsistente.
- O redirecionamento após login aceita apenas caminhos internos (proteção contra open redirect).

## Como executar localmente

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um projeto no [Firebase Console](https://console.firebase.google.com), ative o **Firestore Database** e registre um app Web para obter as credenciais.

3. Copie o arquivo de exemplo e preencha as variáveis:

   ```bash
   cp .env.example .env.local
   ```

   - `NEXT_PUBLIC_FIREBASE_*`: credenciais do app Web do Firebase.
   - `JWT_SECRET`: segredo com pelo menos 32 caracteres (ex.: `openssl rand -base64 32`).

4. Configure as regras do Firestore para o ambiente de desenvolvimento (veja a seção abaixo).

5. (Opcional) Popule o banco com eventos fictícios de demonstração:

   ```bash
   npm run seed
   ```

6. Inicie o projeto:

   ```bash
   npm run dev
   ```

   Acesse [http://localhost:3000](http://localhost:3000).

Scripts disponíveis: `npm run dev`, `npm run build`, `npm run start`, `npm run lint`, `npm run seed`.

## Regras do Firestore

Este projeto usa autenticação própria (JWT e hash de senha no servidor), e não o Firebase Authentication. Por isso, o acesso ao Firestore é feito pelo SDK cliente, a partir do servidor Next.js, sem uma identidade do Firebase por usuário.

Para o ambiente acadêmico de desenvolvimento, use regras abertas temporariamente:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

> **Limitação conhecida:** essas regras não são adequadas para produção. Em um sistema real, o recomendado é acessar o Firestore pelo `firebase-admin` no servidor (com uma conta de serviço guardada em variável de ambiente) e manter as regras fechadas para o cliente.

## Deploy (Vercel)

1. Envie o repositório para o GitHub.
2. Importe o projeto na [Vercel](https://vercel.com) e cadastre as variáveis `NEXT_PUBLIC_FIREBASE_*` e `JWT_SECRET` em *Settings > Environment Variables*.
3. Faça o deploy. As páginas de eventos são geradas na build, por isso rode `npm run seed` antes (ou cadastre eventos pelo painel).

> Status: o deploy ainda não foi realizado nem o repositório publicado.
