# TradePay

Full-stack marketplace monorepo: Expo mobile/web frontend, Spring Boot API, and Cloudflare Workers edge layer.

## Structure

```text
tradepay/
├── frontend/     # Expo (React Native) app
├── backend/      # Spring Boot API
├── workers/      # Cloudflare Workers + Queues
├── infra/        # Docker Compose (PostgreSQL, Redis)
├── README.md
└── SETUP.md
```

## Quick start

1. Start infrastructure:

```bash
cd infra
docker compose up -d
```

2. Start backend:

```bash
cd backend
./mvn spring-boot:run
```

3. Start frontend:

```bash
cd frontend
npm install
npm run dev
```

4. Start worker:

```bash
cd workers
npm install
npm run dev
```

See [SETUP.md](./SETUP.md) for the full validation checklist and connectivity tests.

## Architecture

```text
Frontend (Expo)
      ↓
Cloudflare Worker (edge)
      ↓
Queue (async events)
      ↓
Spring Boot (core logic)
      ↓
PostgreSQL
```

## Health checks

| Service  | URL |
|----------|-----|
| Backend  | `GET http://localhost:8080/api/health` |
| Backend test | `GET http://localhost:8080/api/test` |
| Worker   | `GET http://localhost:8787/test` |
| Frontend | Expo dev server (see terminal output) |
