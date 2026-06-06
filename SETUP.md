# SETUP.md — TradePay Full Stack Environment Setup

## 1. Project Overview

This project contains:

- **frontend/** — Expo (React Native) mobile/web UI
- **backend/** — Spring Boot (Java 17) API
- **workers/** — Cloudflare Workers (edge API layer)
- **infra/** — Docker Compose for PostgreSQL and Redis

---

## 2. Folder Structure (Monorepo)

```text
tradepay/
├── frontend/
├── backend/
├── workers/
├── infra/
├── README.md
└── SETUP.md
```

---

## 3. Required Tools

| Tool | Check |
|------|-------|
| Java 17+ | `java -version` (use Java 17; see `backend/mvn` helper if multiple JDKs installed) |
| Maven (wrapper included) | `cd backend && ./mvnw -version` |
| Node.js 18+ | `node -v` |
| npm | `npm -v` |
| Docker (optional) | `docker compose version` |
| Wrangler (Workers) | `npx wrangler --version` |

---

## 4. Infrastructure (PostgreSQL + Redis)

```bash
cd infra
./up.sh
```

`up.sh` starts Podman/Docker Compose and, on Linux with Podman, enables the user socket if needed. You can also run `docker compose up -d` from `infra/` once the container engine is running.

Verify:

```bash
docker compose ps   # or: podman compose ps
pg_isready -h localhost -p 5433
```

Database defaults match `backend/src/main/resources/application.yml`:

- Host: `localhost:5433` (host port; avoids conflict with a system PostgreSQL on 5432)
- Database: `tradepay`
- User / password: `postgres` / `postgres`

---

## 5. Backend (Spring Boot)

```bash
cd backend
./mvn spring-boot:run   # uses Java 17 via backend/mvn helper
# or: JAVA_HOME=/usr/lib/jvm/java-1.17.0-openjdk-amd64 ./mvnw spring-boot:run
```

### Health check

```bash
curl http://localhost:8080/api/health
```

Expected:

```json
{"status":"OK"}
```

### Connectivity test endpoint

```bash
curl http://localhost:8080/api/test
```

Expected:

```text
OK from Spring Boot
```

### Event endpoint (Worker → Backend)

```bash
curl -X POST http://localhost:8080/api/event \
  -H "Content-Type: application/json" \
  -d '{"type":"LIKE"}'
```

Expected backend log: `Event received: LIKE`

---

## 6. Frontend (Expo)

```bash
cd frontend
npm install
cp .env.example .env   # optional
npm run dev
```

Use `frontend/lib/config.ts` helpers for connectivity tests:

```ts
import { pingBackend, pingWorker, sendWorkerEvent } from "@/lib/config";
```

| Test | Function | Expected |
|------|----------|----------|
| Frontend → Backend | `pingBackend()` | `OK from Spring Boot` |
| Frontend → Worker | `pingWorker()` | `Worker is running` |
| Queue trigger | `sendWorkerEvent()` | `Queued!` |

---

## 7. Cloudflare Workers

```bash
cd workers
npm install
npx wrangler login          # once, for deploy
npx wrangler queues create tradepay-events   # once, for production queue
npm run dev
```

Worker runs at `http://localhost:8787`.

### Endpoints

| Method | Path | Response |
|--------|------|----------|
| GET | `/test` | `Worker is running` |
| POST | `/send-event` | `Queued!` |
| POST | `/forward-event` | Forwards JSON body to Spring Boot `/api/event` |

Queue bindings are configured in `workers/wrangler.toml`.

Monitor queue consumer logs:

```bash
cd workers && npm run tail
```

---

## 8. End-to-End Connectivity Tests

Run all services in separate terminals:

```bash
# Terminal 1 — infra
cd infra && ./up.sh

# Terminal 2 — backend
cd backend && ./mvnw spring-boot:run

# Terminal 3 — frontend
cd frontend && npm run dev

# Terminal 4 — worker
cd workers && npm run dev
```

---

## 9. Environment Variables

### Backend

Copy `backend/.env.example` if using external env injection. JWT and DB settings live in `application.yml`.

### Frontend

Copy `frontend/.env.example`:

```env
EXPO_PUBLIC_API_URL=http://localhost:8080
EXPO_PUBLIC_WORKER_URL=http://localhost:8787
```

### Worker

Set in `workers/wrangler.toml`:

```toml
[vars]
API_URL = "http://localhost:8080"
```

---

## 10. System Architecture Validation

```text
Frontend
   ↓
Cloudflare Worker (edge)
   ↓
Queue (async events)
   ↓
Spring Boot (core logic)
   ↓
Database
```

When all checks pass, you are ready to implement features (login, streams, chat, wallet).

---

## 11. Common Issues

### Worker not running

- Run `npx wrangler login`
- Ensure Node.js 18+

### Queue not receiving messages

- Confirm queue binding in `wrangler.toml`
- Create queue: `wrangler queues create tradepay-events`
- Use `wrangler tail` to inspect logs

### Backend not reachable from Worker

- Confirm `API_URL` in `wrangler.toml`
- For remote Workers calling local Spring Boot, use a tunnel (e.g. ngrok)

### Database connection failed

- Start infra: `cd infra && ./up.sh`
- Verify credentials in `application.yml` (PostgreSQL on host port **5433**)
- If using Podman on Linux: `systemctl --user start podman.socket` (or run `./up.sh`, which tries this for you)
- If port 5433 is in use: `podman ps` / `docker compose ps` and stop the conflicting container

### Maven “No goals have been specified”

- Always pass a goal, e.g. `./mvnw spring-boot:run` or `./mvnw compile`, not bare `./mvnw`
- In IntelliJ, use run configuration **Backend (spring-boot:run)** or set Maven **Command line** to `spring-boot:run`

### Podman image pull errors

- Use fully qualified images (already set in `docker-compose.yml`), e.g. `docker.io/library/postgres:16-alpine`
