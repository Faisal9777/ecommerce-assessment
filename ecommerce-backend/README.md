# E-commerce Ordering & Payment Backend (Node/Express + TypeScript + Prisma)

## Quick start (Docker)
1) Copy env
```bash
cp .env.example .env
```

2) Start services
```bash
docker compose up --build
```

3) Run migrations + seed (if not already)
```bash
docker compose exec api npm run prisma:migrate
docker compose exec api npm run seed
```

API: http://localhost:3000/api  
Swagger: http://localhost:3000/api/docs

## Local dev (without Docker)
```bash
npm i
cp .env.example .env
# set DATABASE_URL to localhost postgres, REDIS_URL to localhost redis
npm run prisma:migrate
npm run seed
npm run dev
```

## Stripe webhooks (local)
- Ensure `STRIPE_WEBHOOK_SECRET` is set.
- Expose your server with ngrok:
```bash
ngrok http 3000
```
- Set Stripe webhook endpoint to `https://<ngrok>/api/webhooks/stripe`.

> Important: Stripe signature verification requires the **raw request body** on the webhook route.

## bKash (Tokenized Checkout)
This template implements the tokenized checkout flow endpoints (grant token, create payment, execute payment, query).
Set your sandbox/live credentials in `.env`.
