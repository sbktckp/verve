# Seat reservation race test

Proves that the price tiers and seat cap hold when many people claim seats at
the same instant. It starts a real, throwaway PostgreSQL server, applies the
real migrations `0048_seat_reservations.sql` and
`0064_reserve_seat_invoker_wrapper.sql`, and opens one database connection per
simulated runner. It never touches your Supabase project.

```bash
cd scripts/race-test
npm install
npm test
```

## What it checks

| Scenario | Expectation |
|---|---|
| 200 people claim an 80-seat run (tiers 20 / 40 / 20) at once | exactly 20 seats at ₹99, 40 at ₹129, 20 at ₹149, 120 told the run is full, 80 live holds |
| All 80 holders pay at once | 80 registrations, every hold released, the 81st person is refused |
| 19 seats paid, 10 people race for the last ₹99 seat | exactly one gets ₹99, the other nine get ₹129 |
| The ₹99 holder abandons checkout | with nine holds queued behind, the next claimant pays ₹129; with nobody queued, ₹99 is offered again |
| Double click or reopened checkout | same hold, same locked price, still one hold |
| Paying after the hold expired | refused when someone else took the seat, accepted when the seat is free |
| 40 direct inserts into 10 free seats (webhook, reconcile, free RSVP) | exactly 10 succeed |
| Verify call and webhook fulfil one payment together | one ticket, the other gets a unique violation |
| The 200-person stampede, 20 times | identical exact results every time |

The run writes `results.json` next to the script.

`auth.uid()` and the Supabase roles are stubbed with the same behaviour
(`request.jwt.claim.sub`) so the migrations run unchanged.
