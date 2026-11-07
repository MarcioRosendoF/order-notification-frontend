# Order Notification Frontend

Web console for the [`order-notification-service`](https://github.com/MarcioRosendoF/order-notification-service) API: orders, items and the notifications published by the service on every status change.

Work in progress. The scaffold is in place; the screens are built commit by commit.

## Stack

- Vite + React + TypeScript
- Tailwind CSS v4 (`@tailwindcss/vite`)
- TanStack Query (server state)
- React Router
- axios

## Requirements

Node.js 20+ and the backend running on `http://localhost:8080` (Postgres + RabbitMQ via `docker compose up -d` in the backend repo).

## Running

```bash
npm install
npm run dev
```

The app runs on `http://localhost:5173`. Every request to `/api/*` is proxied to `http://localhost:8080/*` — the `/api` prefix is stripped by the dev server, so the backend does not need CORS or a context path.

```bash
npm run build    # type check + production build
npm run lint
npm run preview  # serves the build with the same /api proxy
```
