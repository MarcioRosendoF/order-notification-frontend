# Order Notification Frontend

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](LICENSE)
[![CI](https://github.com/MarcioRosendoF/order-notification-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/MarcioRosendoF/order-notification-frontend/actions/workflows/ci.yml)

![Order Notifications app](docs/screenshot.png)

[Português](#portugues) | [English](#english)

---

<a name="portugues"></a>

## Português

Console web em React + TypeScript para a [Order Notification Service](https://github.com/MarcioRosendoF/order-notification-service), uma API de pedidos que publica um evento no RabbitMQ a cada mudança de status.

É o meu terceiro projeto prático com React, e o degrau aqui é **estado de servidor**: parar de escrever `useEffect` + `useState` para cada fetch e deixar cache, invalidação e polling com o TanStack Query.

Não é a tela de um cliente final. O backend não tem autenticação nem cadastro de clientes, e o `GET /orders` devolve todos os pedidos: este app é o console de quem opera pedidos.

### Funcionalidades

- Lista de pedidos paginada, com filtro por status no servidor
- Criar pedido com linhas de item dinâmicas, validação no cliente e total estimado
- Detalhe com itens, subtotal por linha e o total calculado pelo servidor
- Mudança de status só pelas transições permitidas; "Cancel" pede confirmação
- Notificações do pedido atualizando sozinhas a cada 5 segundos
- Feed de notificações paginado, com auto-refresh, refresh manual e filtro por pedido
- Identidade local: um UUID de cliente gerado no primeiro acesso e guardado no `localStorage`
- 404 para pedido inexistente e para rota desconhecida, com ErrorBoundary envolvendo as rotas
- `document.title` por tela

### Tecnologias

- React 19 + TypeScript (`strict`, zero `any` explícito)
- Vite 8
- Tailwind CSS 4
- React Router 7
- TanStack Query 5 (cache, invalidação, polling, mutações)
- axios com uma instância só: `baseURL: /api`, timeout de 10s e erro normalizado em uma camada
- Vitest + React Testing Library (jsdom)
- oxlint
- GitHub Actions (CI: `npm ci` + lint + test + build em push e pull request)

### Como rodar

1. Suba o backend na porta 8080. No repositório do backend: `docker compose up -d` (Postgres 15 e RabbitMQ 3, com painel em http://localhost:15672) e `./mvnw spring-boot:run` — o perfil `dev` já aponta para as credenciais locais, sem variável de ambiente
2. `npm install` (Node 24)
3. `npm run dev`
4. Acesse http://localhost:5173
5. Crie pedidos pela tela **New order**, use os botões do detalhe para mudar o status e acompanhe as notificações no detalhe e no feed. O Swagger em http://localhost:8080/swagger-ui/index.html serve para semear pedidos direto na API

O Vite faz proxy de `/api` para `http://localhost:8080`, com um `rewrite` que remove o prefixo — no `server` e no `preview`, então o backend não precisa de CORS nem de context path.

O prefixo `/api` não é decorativo: o app tem rotas com os mesmos caminhos da API (`/orders/:id`, `/notifications`) e o Vite casa a regra de proxy por prefixo. Sem ele, um F5 ou um link direto nessas telas receberia JSON do backend no lugar do `index.html`.

### Endpoints consumidos

| Método | Rota | O que faz |
|---|---|---|
| GET | `/orders` | lista paginada, filtro opcional por `status` |
| GET | `/orders/{id}` | detalhe do pedido com os itens |
| POST | `/orders` | cria o pedido |
| PATCH | `/orders/{id}/status` | muda o status e publica o evento |
| GET | `/notifications` | feed paginado, filtro opcional por `orderId` |

### Decisões

- TanStack Query no lugar de `useEffect` por tela: cada tela declara sua query key e o cache cuida do resto. Paginar usa `placeholderData: keepPreviousData`, então a página anterior fica na tela enquanto a próxima chega, e "Updating…" aparece só no refetch, nunca no primeiro load
- Polling de 5s em vez de push: o backend publica no RabbitMQ, mas não expõe SSE nem WebSocket. `refetchInterval: 5000` resolve com o mesmo cache, em troca de uma janela de até 5s e da pausa com a aba em background (o `refetchOnWindowFocus` atualiza ao voltar)
- UUID de cliente no `localStorage`: o `POST /orders` exige `customerId` e não existe cadastro de clientes, então o app gera o UUID, guarda e mostra truncado na NavBar, com um botão para gerar outro. Sem login falso
- UUID validado no cliente antes da chamada: id malformado no backend não é 400 nem 404, é 500. Id de rota inválido cai no 404 da tela e filtro inválido avisa no input, sem request
- Grafo de status espelhado do backend: os botões saem de `PENDING → CONFIRMED | CANCELLED`, `CONFIRMED → CANCELLED` com `CANCELLED` terminal. A validação do servidor continua sendo a verdade, então o 422 aparece na tela quando ela fica velha
- `staleTime` de 30s e `retry` que desiste na hora em 4xx: erro de cliente não melhora repetindo, só 5xx e falha de rede tentam de novo

### Idioma e formatação

Textos de interface em inglês, porque é decisão de código. Mensagens de erro do backend aparecem exatamente como vieram (inglês, incluindo o `Cannot transition from X to Y` do 422). Dinheiro e data usam `Intl` em pt-BR (`R$ 1.234,56`, `16/11/2026, 14:04`): locale de dado não é texto de interface.

### Limitações conhecidas

- Sem autenticação em nenhum endpoint: qualquer pessoa com a URL vê e opera todos os pedidos
- Notificações por polling de 5s, não push
- Sem cadastro de clientes: o `customerId` é um UUID local, não uma conta
- `ORDER_PENDING` existe no enum do backend mas nunca é gerado: o `POST /orders` não publica evento, então a primeira notificação de um pedido é `ORDER_CONFIRMED` ou `ORDER_CANCELLED`
- Não dá para editar itens nem excluir pedido — a API só permite `PATCH` de status
- A notificação pode chegar alguns instantes depois do `PATCH`, por causa do consumer do RabbitMQ: é o polling que cobre, não é bug do front
- Paginação só com Anterior/Próxima (`size=10`, ordenado por `createdAt` DESC nos pedidos e `sentAt` DESC nas notificações)
- Os testes automatizados cobrem as regras de status, o formulário de novo pedido e as ações de status; telas e hooks de query não têm teste
- Sem deploy: o backend depende de Postgres e RabbitMQ locais via docker-compose

---

<a name="english"></a>

## English

React + TypeScript web console for the [Order Notification Service](https://github.com/MarcioRosendoF/order-notification-service), an orders API that publishes an event to RabbitMQ on every status change.

This is my third hands-on React project, and the step up here is **server state**: stop writing `useEffect` + `useState` for every fetch and let TanStack Query handle caching, invalidation and polling.

It is not a customer-facing screen. The backend has no authentication and no customer registry, and `GET /orders` returns every order: this app is the console of whoever operates orders.

### Features

- Paginated order list with a server-side status filter
- Create an order with dynamic item rows, client-side validation and an estimated total
- Order detail with items, per-line subtotal and the total calculated by the server
- Status changes only through the allowed transitions; "Cancel" asks for confirmation
- Order notifications refreshing on their own every 5 seconds
- Paginated notifications feed with auto-refresh, manual refresh and per-order filter
- Local identity: a customer UUID generated on first load and stored in `localStorage`
- 404 for a missing order and for an unknown route, with an ErrorBoundary around the routes
- `document.title` per screen

### Tech stack

- React 19 + TypeScript (`strict`, no explicit `any`)
- Vite 8
- Tailwind CSS 4
- React Router 7
- TanStack Query 5 (cache, invalidation, polling, mutations)
- axios with a single instance: `baseURL: /api`, 10s timeout and error normalisation in one layer
- Vitest + React Testing Library (jsdom)
- oxlint
- GitHub Actions (CI: `npm ci` + lint + test + build on push and pull request)

### How to run

1. Start the backend on port 8080. In the backend repository: `docker compose up -d` (Postgres 15 and RabbitMQ 3, management UI on http://localhost:15672) and `./mvnw spring-boot:run` — the `dev` profile already points to the local credentials, no environment variable needed
2. `npm install` (Node 24)
3. `npm run dev`
4. Open http://localhost:5173
5. Create orders through the **New order** screen, use the detail buttons to change the status and watch the notifications arrive on the detail and the feed. The Swagger at http://localhost:8080/swagger-ui/index.html is there to seed orders straight into the API

Vite proxies `/api` to `http://localhost:8080` with a `rewrite` that strips the prefix — for `server` and `preview`, so the backend needs neither CORS nor a context path.

The `/api` prefix is not decorative: the app has routes sharing the API paths (`/orders/:id`, `/notifications`) and Vite matches proxy rules by prefix. Without it, a refresh or a direct link on those screens would get JSON from the backend instead of the `index.html`.

### Consumed endpoints

| Method | Path | What it does |
|---|---|---|
| GET | `/orders` | paginated list, optional `status` filter |
| GET | `/orders/{id}` | order detail with its items |
| POST | `/orders` | creates the order |
| PATCH | `/orders/{id}/status` | changes the status and publishes the event |
| GET | `/notifications` | paginated feed, optional `orderId` filter |

### Decisions

- TanStack Query instead of `useEffect` per screen: each screen declares its query key and the cache does the rest. Pagination uses `placeholderData: keepPreviousData`, so the previous page stays on screen while the next one arrives, and "Updating…" only shows on refetch, never on the first load
- 5s polling instead of push: the backend publishes to RabbitMQ but exposes neither SSE nor WebSocket. `refetchInterval: 5000` solves it with the same cache, in exchange for an up-to-5s window and a pause while the tab is in the background (`refetchOnWindowFocus` refreshes when it comes back)
- Customer UUID in `localStorage`: `POST /orders` requires a `customerId` and there is no customer registry, so the app generates the UUID, stores it and shows it truncated in the NavBar, with a button to generate another one. No fake login
- UUID validated on the client before the call: a malformed id on the backend is neither 400 nor 404, it is 500. An invalid route id lands on the screen's 404 and an invalid filter warns on the input, with no request
- Status graph mirrored from the backend: the buttons come from `PENDING → CONFIRMED | CANCELLED`, `CONFIRMED → CANCELLED` with `CANCELLED` terminal. The server validation is still the source of truth, so the 422 shows up when the screen is stale
- `staleTime` of 30s and a `retry` that gives up immediately on 4xx: a client error does not get better by repeating, only 5xx and network failures try again

### Language and formatting

User interface text is in English, as a code decision. Backend error messages are shown exactly as they come (English, including the `Cannot transition from X to Y` from the 422). Money and dates use `Intl` in pt-BR (`R$ 1.234,56`, `16/11/2026, 14:04`): data locale is not interface text.

### Known limitations

- No authentication on any endpoint: anyone with the URL can see and operate every order
- Notifications through 5s polling, not push
- No customer registry: the `customerId` is a local UUID, not an account
- `ORDER_PENDING` exists in the backend enum but is never generated: `POST /orders` publishes no event, so a order's first notification is either `ORDER_CONFIRMED` or `ORDER_CANCELLED`
- Items cannot be edited and orders cannot be deleted — the API only allows a status `PATCH`
- A notification may arrive a few moments after the `PATCH`, because of the RabbitMQ consumer: that is what the polling covers, not a frontend bug
- Pagination is Previous/Next only (`size=10`, sorted by `createdAt` DESC for orders and `sentAt` DESC for notifications)
- The automated tests cover the status rules, the new order form and the status actions; screens and query hooks have no tests
- No deploy: the backend depends on a local Postgres and RabbitMQ through docker-compose

---

Developed by [Marcio](https://github.com/MarcioRosendoF)
