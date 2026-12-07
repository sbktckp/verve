# Verve Run Club

The website and ticketing system for Verve, a running community in
Bhubaneswar. Runners sign up, buy tickets, get a QR ticket by email, are
checked in and timed on race day, and land on the leaderboard. Organisers run
everything from an admin panel on their phones.

**Live:** [ververun.club](https://ververun.club)

Next.js 16 (App Router) · React 19 · TypeScript · Supabase (Postgres, Auth,
Storage, RLS) · Razorpay · Resend · Vercel

## Highlights

- **Race-safe tiered pricing.** Early seats cost less (for example 20 at ₹99,
  40 at ₹129, 20 at ₹149). Seats are claimed through a Postgres function that
  holds a seat at a locked price during checkout, so a rush of buyers can never
  oversell a run or get the wrong price. A stress test proves it (see below).
- **Payments that cannot get lost.** Razorpay orders are created on the server,
  signatures are verified, and the same fulfilment runs from the checkout
  callback, a signed webhook and an admin reconcile tool, with a database
  constraint so a payment is never fulfilled twice.
- **QR tickets and race-day check-in.** Every registration gets a bib number and
  a QR code. Organisers scan it with the phone camera (or type the bib), start
  the race, and record finish times.
- **Leaderboards and stats:** pace and time maths with tie-aware ranking,
  per-distance boards, total club kilometres and weekly attendance streaks.
- **Duo tickets** for partner runs, with partner lookup by email.
- **Branded email** through Resend: welcome, ticket confirmation, race start and
  finish results, plus Supabase auth emails sent through a verified webhook hook.
- **Security:** row-level security on every table, private security-definer
  functions, invoker views, and admin checks on the server for every admin page
  and API route.
- **Sign-in** with Google or email and password, profile photos, and
  self-service account deletion.
- **SEO and sharing:** generated Open Graph images per run, JSON-LD, sitemap and
  `llms.txt`.

## Run locally

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run dev                  # http://localhost:3000
npm run lint
npm run build
```

Apply the SQL files in `supabase/migrations/` in order to a Supabase project.
Admins are listed twice, on purpose: in the `admins` table (used by the
database's RLS policies) and in the `ADMIN_EMAILS` environment variable (used by
the app's server-side checks).

## Seat reservation stress test

[`scripts/race-test`](scripts/race-test/README.md) starts a throwaway Postgres
server, applies the real seat-reservation migrations and fires hundreds of
concurrent buyers at one run: 200 people for 80 seats, races for the last
cheap seat, abandoned checkouts, expired holds and duplicate webhooks. Every
scenario must give the exact same result on every run.

```bash
cd scripts/race-test && npm install && npm test
```

## Structure

```
src/
  app/              pages, admin panel and API routes (payments, webhooks, scan, emails)
  components/       UI by feature: runs, admin, community, festive, layout
  lib/
    payments/       order fulfilment shared by checkout, webhook and reconcile
    email/          Resend client and templates
    supabase/       browser, server and admin clients
    stats.ts        pace, time and ranking maths
supabase/migrations/  the full database history, in order
scripts/race-test/    concurrency test for seat reservations
```

## Credits

Built by [Smit Patil](https://smit.website). The Verve name, logo and event
photos belong to the club.
