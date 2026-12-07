<h1 align="center">VERVE RUN CLUB</h1>
<p align="center"><b>The website, ticketing and race-day system behind a Bhubaneswar running community.</b><br>Sign up, pay, get a QR ticket, get scanned at the start line, get timed, land on the leaderboard.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Postgres%20%2B%20RLS-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Razorpay-payments-0C2451?style=for-the-badge&logo=razorpay&logoColor=white" alt="Razorpay" />
</p>

<p align="center">
  <a href="https://ververun.club"><b>ververun.club</b></a> &nbsp;·&nbsp;
  <a href="https://smit.website/work/verve-run-club">case study</a> &nbsp;·&nbsp;
  <a href="#read-the-code-in-this-order">read the code</a>
</p>

<p align="center"><img src=".github/preview.png" alt="Verve Run Club" width="88%" /></p>

---

## WHAT THIS IS

Verve started as a free community run that cost the club money every time. I built this platform so runs could be ticketed, paid for and run without a spreadsheet: the first paid run brought in about ₹10,000 where a free one used to cost about ₹2,000.

It is a real production system with real money moving through it, so most of the interesting code is about things going wrong: two hundred people clicking "book" in the same second, a phone that switches to a UPI app and never comes back, a webhook and a browser both trying to issue the same ticket.

## WHAT I BUILT

| | |
|---|---|
| **Tiered pricing that cannot oversell** | Early seats cost less (for example 20 at ₹99, 40 at ₹129, 20 at ₹149). A Postgres function holds a seat at a locked price during checkout, so a rush of buyers always gets exactly the right seats at exactly the right prices. |
| **Payments that never lose a ticket** | Orders are created on the server, signatures are verified with HMAC, and one shared fulfilment function runs from three places: the checkout callback, a signed webhook, and an admin reconcile tool. A unique constraint makes double fulfilment impossible. |
| **QR tickets and a phone scanner** | Every booking gets a bib number and a QR code. Organisers scan tickets with a phone camera (or type the bib), start the race, and record finish times. |
| **Leaderboards and stats** | Pace and time maths with tie-aware ranking, per-distance boards, club kilometre totals and weekly attendance streaks. |
| **Duo tickets** | Partner runs where two people book one pair, with a partner lookup by email. |
| **Email that sounds like the club** | Welcome, ticket, race-start and results emails through Resend, plus Supabase auth emails sent through a verified webhook. |
| **Security in the database** | Row-level security on every table, private security-definer functions, invoker views, and a server-side admin check on every admin page and route. |

## READ THE CODE IN THIS ORDER

If you are learning, this is the path I would take through the repo.

1. **[`supabase/migrations/0048_seat_reservations.sql`](supabase/migrations/0048_seat_reservations.sql)**: how a seat hold and a locked price work inside one Postgres transaction. This is the heart of the system.
2. **[`scripts/race-test/`](scripts/race-test/README.md)**: the proof. It starts a throwaway Postgres, applies the real migrations and fires 200 concurrent buyers at an 80-seat run, twenty times over, expecting the identical result every time.
3. **[`src/app/api/payments/create-order/route.ts`](src/app/api/payments/create-order/route.ts)** then **[`verify/route.ts`](src/app/api/payments/verify/route.ts)**: claim a seat, create a Razorpay order, verify the signature.
4. **[`src/lib/payments/fulfillOrder.ts`](src/lib/payments/fulfillOrder.ts)**: the single function that turns a captured payment into a ticket, safe to call twice.
5. **[`src/app/api/webhooks/razorpay/route.ts`](src/app/api/webhooks/razorpay/route.ts)**: why the signature must be checked over the raw request bytes, and why only `payment.captured` counts.
6. **[`src/components/admin/ScannerView.tsx`](src/components/admin/ScannerView.tsx)** and **[`src/app/api/admin/scan/route.ts`](src/app/api/admin/scan/route.ts)**: the race-day scanner.
7. **[`src/lib/stats.ts`](src/lib/stats.ts)**: pace, time and ranking maths.

The long-form write-ups:

- [How the price tiers survive 200 people clicking at once](https://smit.website/blog/ticket-price-tiers-seat-holds-postgres)
- [Razorpay webhooks and nightly reconciliation in Next.js](https://smit.website/blog/razorpay-webhooks-reconciliation-nextjs)
- [Building the run club website with Next.js and Supabase](https://smit.website/blog/build-run-club-website-nextjs-supabase)
- [Turning a free run club into a paid event](https://smit.website/blog/free-run-club-to-paid-event)

## STACK

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19, TypeScript | Server routes for payments next to the pages that use them |
| Database and auth | Supabase: Postgres, Auth, Storage, RLS | Concurrency rules live in SQL, where they can be tested |
| Payments | Razorpay | UPI, cards and netbanking for Indian runners |
| Email | Resend | Branded transactional and auth emails |
| QR | `qrcode` to draw tickets, `html5-qrcode` to scan them | Works in any phone browser, no app install |
| Hosting | Vercel | Preview deploys for every change |

## RUN IT LOCALLY

```bash
git clone https://github.com/sbktckp/verve.git
cd verve
npm install
cp .env.example .env.local   # fill in your own Supabase, Razorpay and Resend keys
npm run dev                  # http://localhost:3000
```

Apply the SQL files in `supabase/migrations/` in order to your own Supabase project. Admins are listed in two places on purpose: the `admins` table (used by RLS policies inside the database) and the `ADMIN_EMAILS` environment variable (used by the app's server checks).

Run the concurrency test:

```bash
cd scripts/race-test && npm install && npm test
```

## STRUCTURE

```
src/
  app/                pages, the admin panel and API routes (payments, webhooks, scan, emails)
  components/         UI grouped by feature: runs, admin, community, festive, layout
  lib/
    payments/         order fulfilment shared by checkout, webhook and reconcile
    email/            Resend client and templates
    supabase/         browser, server and admin clients
    stats.ts          pace, time and ranking maths
supabase/migrations/  the full database history, in order
scripts/race-test/    concurrency test for seat reservations
```

## WHAT I LEARNED

- **Put the hard guarantees in the database.** Seat limits and price tiers enforced in application code break under concurrency. Enforced in one Postgres transaction, they hold.
- **Every payment path ends in the same function.** The browser, the webhook and the reconcile tool all call one idempotent fulfilment step, so there is only one thing to get right.
- **Test the race, not the happy path.** The stress test found real bugs that clicking through the site never would.

---

<p align="center">Built by <a href="https://smit.website"><b>Smit Bharat Patil</b></a>, Director of Growth & Technology at Verve Run Club.<br><sub>The Verve name, logo and event photos belong to the club. The code is shared so others can learn from it.</sub></p>
