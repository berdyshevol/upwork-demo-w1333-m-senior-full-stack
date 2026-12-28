# Marketplace Admin Panel — Demo

## Live demo

https://upwork-demo-w1333-m-senior-full-stack.vercel.app


An admin panel for a private-chef marketplace built with Next.js (App Router), TypeScript, Tailwind and shadcn-style UI primitives.

## What it demonstrates

- **Bookings dashboard** (`/`) — 8 seeded bookings with status, chef, customer, amount and date; status filter and customer/chef search kept in the URL query string, updated without a full reload.
- **Booking detail** (`/bookings/[id]`) — line items, payout split (15% platform fee), and a chronological action-history log.
- **Refund workflow** — request a refund with amount + reason; server-side validation rejects amounts above the booking total and non-refundable bookings (cancelled / already refunded / request already open).
- **Role-gated decisions** — a role selector (admin / moderator, not a login). Only admin can approve or decline; moderators see refunds read-only and the server action rejects them too.
- **Chef moderation queue** (`/moderation`) — approve or flag (reason required) a chef; each action appends a timestamped history entry.
- **Payouts summary** (`/payouts`) — gross, refunds, platform fee and net payable per chef, computed on the server from bookings + approved refunds.

### State and persistence

Seed data is read-only code (`lib/data.ts`). Everything the visitor does — role, refund requests/decisions, moderation actions, history entries — is stored in one signed, httpOnly cookie (`lib/store.ts`) and read on every server render, so it survives reloads and works on any serverless instance. Nothing is held in server memory. Each browser has its own sandbox; "Reset to seeded baseline" in the footer clears it. No database, no real payments, no real auth.

## Run locally

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm build
pnpm exec playwright install --with-deps chromium
pnpm test           # Playwright acceptance tests (set DEMO_TEST_PORT to change the port)
```
