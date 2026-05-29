# TradePay Backend

Spring Boot + PostgreSQL REST API for the TradePay marketplace.

## Requirements
- Java 17+
- Maven 3.8+
- PostgreSQL 14+

## Setup

1. Create the database:
```sql
CREATE DATABASE tradepay;
```

2. Update credentials in `src/main/resources/application.yml` if needed (default: `postgres/postgres`).

3. Run:
```bash
cd backend
./mvnw spring-boot:run
```

Server starts on `http://localhost:8080`.

## API Endpoints

### Auth
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/signup` | Register (role: BUYER or SELLER) |
| POST | `/api/auth/login` | Login → returns JWT |

### Products
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | All products (paginated) |
| GET | `/api/products/{id}` | Product detail |
| GET | `/api/products/search?q=` | Search |
| GET | `/api/products/top-selling` | Top sellers |
| GET | `/api/products/{id}/similar` | Similar products |
| GET | `/api/products/seller/mine` | Seller's own products |
| POST | `/api/products` | Create product (seller) |
| PUT | `/api/products/{id}` | Update product (seller) |
| DELETE | `/api/products/{id}` | Soft-delete product (seller) |

### Orders
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/orders` | Place order (buyer) |
| GET | `/api/orders/my` | Buyer's orders |
| GET | `/api/orders/seller` | Seller's orders |
| GET | `/api/orders/{id}` | Order detail |
| PATCH | `/api/orders/{id}/status?status=` | Update status (seller) |

### Wallet
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/wallet` | Get balance |
| POST | `/api/wallet/topup?amount=` | Top up |
| GET | `/api/wallet/transactions` | Transaction history |

### Reviews
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products/{id}/reviews` | Get reviews |
| POST | `/api/products/{id}/reviews` | Post review (buyer) |

### Notifications
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/notifications` | All notifications |
| GET | `/api/notifications/unread-count` | Unread count |
| PATCH | `/api/notifications/{id}/read` | Mark read |
| POST | `/api/notifications/mark-all-read` | Mark all read |

### Live Sessions
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/live` | Active sessions |
| POST | `/api/live/start?title=` | Start stream (seller) |
| POST | `/api/live/{id}/end` | End stream (seller) |
| POST | `/api/live/{id}/join` | Join session (buyer) |
| POST | `/api/live/{id}/leave` | Leave session (buyer) |

### WebSocket
Connect to `ws://localhost:8080/ws` (SockJS/STOMP).

- Subscribe `/topic/live` — new/ended sessions
- Subscribe `/topic/live/{sessionId}` — viewer count + comments
- Send to `/app/live/{sessionId}/comment` — post a comment

## Authentication
All protected endpoints require:
```
Authorization: Bearer <token>
```
