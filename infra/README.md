# Infrastructure

Local development services for TradePay.

## Services

| Service    | Host port | Purpose        |
|------------|-----------|----------------|
| PostgreSQL | 5433      | Primary database (maps to 5432 inside the container) |
| Redis      | 6379      | Cache / sessions (optional) |

Host port **5433** is used so TradePay does not conflict with a system PostgreSQL install that often listens on **5432**.

## Start / stop

```bash
./up.sh    # start (Podman or Docker)
./down.sh  # stop
```

Equivalent:

```bash
docker compose up -d
docker compose down
```

## Requirements

- Podman or Docker with Compose v2
- On Linux + Podman: user socket (`systemctl --user enable --now podman.socket`) — `./up.sh` attempts to start it if missing

Credentials match `backend/src/main/resources/application.yml`:

- URL: `jdbc:postgresql://localhost:5433/tradepay`
- User / password: `postgres` / `postgres`
