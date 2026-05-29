# Infrastructure

Local development services for TradePay.

## Services

| Service    | Port | Purpose        |
|------------|------|----------------|
| PostgreSQL | 5432 | Primary database |
| Redis      | 6379 | Cache / sessions (optional) |

## Start

```bash
docker compose up -d
```

## Stop

```bash
docker compose down
```

## Notes

- Requires Docker or Podman with compose support.
- Credentials match `backend/src/main/resources/application.yml`.
