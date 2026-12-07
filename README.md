# DeskOps – Ticketing Core

A web-based maintenance ticketing system developed as part of the LogicVeda Web Development Internship.

DeskOps allows residents to report maintenance issues and track tickets through different stages of the service workflow.

## Features

- View maintenance tickets in a dashboard
- Create maintenance tickets
- Set ticket priorities
- Update ticket statuses
- Store ticket data in PostgreSQL
- Organisation-scoped ticket queries
- Email-to-ticket webhook endpoint
- Demo data seeding

## Technology Stack

**Frontend:** React, TypeScript, Vite, CSS

**Backend:** Node.js, Express, TypeScript

**Database:** PostgreSQL, Supabase, Prisma ORM

**Testing:** Vitest, Supertest

## Project Structure

```text
DeskOps-Phase-1-Ticketing-Core/
├── client/                 # React frontend
├── prisma/                 # Database schema, migrations and seed
├── src/
│   ├── middleware/         # Authentication middleware
│   ├── routes/             # API routes
│   ├── services/           # Business logic
│   ├── lib/                # Shared utilities
│   └── server.ts           # Backend entry point
├── .env.example
└── README.md
```

## Prerequisites

- Node.js 22 or later
- npm
- PostgreSQL database
- Git

## Local Setup

### 1. Clone the repository

```bash
git clone https://github.com/KUSUM-ui/DeskOps-Phase-1-Ticketing-Core.git
cd DeskOps-Phase-1-Ticketing-Core
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file using `.env.example` as a reference. Configure the database connection and webhook secret.

Never commit `.env` or expose database credentials.

### 4. Generate Prisma client

```bash
npx prisma generate
```

### 5. Apply database migrations

```bash
npx prisma migrate deploy
```

Run this only against the intended project database.

### 6. Start the backend

```bash
npm run dev
```

Backend URL: `http://localhost:3000`

Health check: `http://localhost:3000/health`

### 7. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend URL: `http://localhost:5173`

The Vite development server proxies API requests to the backend on port 3000.

## Demo Data

A seed script is provided for creating sample organisation, resident, property and ticket records.

Run against a development database only:

```bash
DEMO_SEED_CONFIRM=YES npx tsx prisma/seed.ts
```

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Backend health check |
| GET | `/tickets` | List organisation-scoped tickets |
| POST | `/tickets` | Create a ticket |
| GET | `/tickets/:id` | Retrieve a ticket |
| PATCH | `/tickets/:id` | Update ticket details or status |
| POST | `/webhooks/email` | Receive an email webhook |

## Running Tests

Backend tests:

```bash
npm test
```

Backend build:

```bash
npm run build
```

Frontend build:

```bash
cd client
npm run build
```

## Ticket Workflow

`New → Triaged → Assigned → In Progress → On Hold → Resolved → Closed`

Priorities: Low, Normal, High and Urgent.

## Implementation Notes

- Ticket queries are scoped by organisation ID.
- The local demo authentication mode is intended for development demonstrations only.
- Production authentication and deployment configuration are not yet complete.
- The email webhook is a custom endpoint; a production email provider integration is not included.

## Author

Developed as part of the LogicVeda Web Development Internship.

GitHub: https