<<<<<<< HEAD
# Vehicle Rental Nepal 🚗🏔️

A production-ready full-stack platform for vehicle rental, repair, and modification services in Nepal — built with load-balanced backend architecture.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 16 (App Router), Tailwind CSS v4, Framer Motion |
| Backend | Node.js, Express.js 5 |
| Database | MongoDB with Mongoose |
| Auth | JWT + bcrypt, Redis token blacklisting |
| Cache & Sessions | Redis (ioredis) |
| Load Balancer | Nginx (round robin + least connections) |
| Security | Helmet, Redis-backed rate limiting, input validation |
| Containerization | Docker Compose |

## Architecture

```
                    ┌─────────────────┐
                    │   Client / CDN  │
                    └────────┬────────┘
                             │ :80
                    ┌────────▼────────┐
                    │   Nginx (LB)    │
                    │  Round Robin /  │
                    │  Least Conn     │
                    └──┬─────┬─────┬──┘
                       │     │     │
              ┌────────▼┐ ┌─▼────┐ ┌▼────────┐
              │backend-1│ │  -2  │ │backend-3│
              │  :5000  │ │:5000 │ │  :5000  │
              └────┬────┘ └──┬───┘ └────┬────┘
                   │         │          │
          ┌────────▼─────────▼──────────▼────────┐
          │              Redis :6379              │
          │  Rate limits · Token blacklist · Cache│
          └──────────────────────────────────────┘
          ┌──────────────────────────────────────┐
          │           MongoDB :27017             │
          │       vehicle_rental_nepal           │
          └──────────────────────────────────────┘
```

Each backend instance is **fully stateless** — Redis handles shared rate-limit counters, JWT blacklisting for cross-instance logout, and response caching. Every response includes an `X-Backend-Instance` header for debugging.

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- Redis (optional for local dev — backend gracefully degrades)

### Backend Setup

```bash
cd backend
cp .env.example .env     # Edit MONGODB_URI if needed
npm install
npm run seed             # Seeds 8 vehicles + admin/customer accounts
npm run dev              # Starts on http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev              # Starts on http://localhost:3000
```

### Docker Deployment (Production)

Spin up the full stack with Nginx load balancing across 3 backend replicas:

```bash
docker compose up --build -d
```

This starts:
- **Nginx** on port `80` — reverse proxy / load balancer
- **3 backend instances** — `backend-1`, `backend-2`, `backend-3`
- **MongoDB** on port `27017`
- **Redis** on port `6379`

To verify which instance handles a request:
```bash
curl -s http://localhost/api/health | jq '.instance'
```

To switch to least-connections load balancing, edit `nginx/nginx.conf` and change the `proxy_pass` upstream from `backend_round_robin` to `backend_least_conn`.

### Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@vehiclerentalnepal.com | admin123 |
| Customer | ram@example.com | customer123 |

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `POST /api/auth/logout` — Logout (blacklists JWT across all instances)
- `GET /api/auth/me` — Current user (protected)
- `PUT /api/auth/profile` — Update profile (protected)
- `POST /api/auth/forgot-password` — Request password reset
- `POST /api/auth/reset-password` — Reset password with token

### Vehicles
- `GET /api/vehicles` — List with filters, search, pagination
- `GET /api/vehicles/:id` — Vehicle details
- `GET /api/vehicles/:id/availability` — Check date availability
- `POST /api/vehicles` — Create (admin)
- `PUT /api/vehicles/:id` — Update (admin)
- `DELETE /api/vehicles/:id` — Delete (admin)

### Bookings
- `POST /api/bookings` — Create booking (protected)
- `GET /api/bookings` — User's bookings (protected)
- `GET /api/bookings/:id` — Booking detail (protected)
- `PUT /api/bookings/:id/cancel` — Cancel booking (protected)

### Services
- `POST /api/services` — Request repair/modification (protected)
- `GET /api/services` — User's requests (protected)

### Admin
- `GET /api/admin/dashboard` — Analytics (admin)
- `GET /api/admin/bookings` — All bookings (admin)
- `PUT /api/admin/bookings/:id` — Update status (admin)
- `GET /api/admin/services` — All service requests (admin)
- `PUT /api/admin/services/:id` — Update service (admin)
- `GET /api/admin/users` — All users (admin)

### Infrastructure
- `GET /api/health` — Health check (instance ID, uptime, MongoDB/Redis status)
- `GET /nginx-health` — Nginx-level health check

## Features

### Customer
- Browse vehicles with filtering (type, transmission, fuel, price)
- Vehicle detail with image gallery and specs
- Date-based booking with price calculator
- Booking history with cancel capability
- Service request forms (repair & modification)
- Request status tracking

### Admin
- Dashboard with analytics (vehicles, bookings, revenue, users)
- Full vehicle CRUD management
- Booking status management
- Service request handling with cost estimates
- User listing

### Infrastructure
- Nginx load balancing (round robin + least connections)
- 3 horizontally-scaled backend instances
- Redis-backed rate limiting (shared counters across instances)
- JWT token blacklisting via Redis (cross-instance logout)
- Passive health checks with automatic failover
- Gzip compression for JSON API responses
- Instance-tagged responses for debugging

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/vehicle_rental_nepal` |
| `JWT_SECRET` | JWT signing secret | — |
| `JWT_EXPIRE` | JWT expiration | `30d` |
| `CORS_ORIGIN` | Allowed origin | `http://localhost:3000` |
| `INSTANCE_ID` | Backend instance identifier | `backend-{pid}` |
| `REDIS_HOST` | Redis host | `127.0.0.1` |
| `REDIS_PORT` | Redis port | `6379` |

## Deployment

### Docker (Recommended)
```bash
docker compose up --build -d
```

### Manual

#### Frontend → Vercel
```bash
cd frontend && npx vercel
```
Set `NEXT_PUBLIC_API_URL` environment variable.

#### Backend → Render/Railway
Set environment variables from `.env.example`.

#### Database → MongoDB Atlas
Update `MONGODB_URI` in backend environment.
=======
# VehicleRentalNepal
>>>>>>> 4e0aa401958e399ff65741a210f4be5329a939f5
