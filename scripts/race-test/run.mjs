// Real concurrency test for Verve's seat reservation. Run it with:
//   cd scripts/race-test && npm install && npm test
// It runs against an embedded PostgreSQL server (real processes, real row
// locks, one connection per user) and applies the ACTUAL migration files,
// 0048 then 0064, from this repo. Nothing touches your Supabase project.
import EmbeddedPostgres from "embedded-postgres";
import pg from "pg";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const PORT = 54329;
const DATA = "./pgdata";

const results = { scenarios: [], meta: {} };
let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`);
  if (!ok) failures++;
  return ok;
};

const server = new EmbeddedPostgres({
  databaseDir: DATA,
  user: "postgres",
  password: "password",
  port: PORT,
  persistent: false,
  postgresFlags: ["-c", "max_connections=500"],
});
await server.initialise();
await server.start();
await server.createDatabase("race");

const conn = () =>
  new pg.Client({ host: "localhost", port: PORT, user: "postgres", password: "password", database: "race" });

const admin = conn();
await admin.connect();
const ver = (await admin.query("show server_version")).rows[0].server_version;
results.meta.postgres = ver;
console.log("Postgres", ver);

// Minimal stand-ins for what Supabase provides, then the real migrations.
await admin.query(`
  create role anon; create role authenticated; create role service_role;
  create schema auth; create schema private;
  create table auth.users (id uuid primary key);
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create table public.runs (
    id text primary key, date date not null, fee_inr integer not null default 0,
    spots_total integer not null, price_tiers jsonb not null default '[]',
    started_at timestamptz, registration_opens_at timestamptz
  );
  create table public.registrations (
    id uuid primary key default gen_random_uuid(),
    run_id text not null references public.runs (id) on delete cascade,
    user_id uuid not null references auth.users (id) on delete cascade,
    bib_number text not null default 'V-0000', paid boolean not null default false,
    created_at timestamptz not null default now(),
    unique (run_id, user_id)
  );
`);
await admin.query(fs.readFileSync(`${REPO}/supabase/migrations/0048_seat_reservations.sql`, "utf8"));
await admin.query(fs.readFileSync(`${REPO}/supabase/migrations/0064_reserve_seat_invoker_wrapper.sql`, "utf8"));
console.log("Applied migrations 0048 + 0064\n");

const TIERS = JSON.stringify([
  { upTo: 20, fee: 99 },
  { upTo: 60, fee: 129 },
  { upTo: 80, fee: 149 },
]);

let runCounter = 0;
async function newRun(total = 80, tiers = TIERS) {
  const id = `run-${++runCounter}`;
  await admin.query(
    "insert into public.runs (id, date, spots_total, price_tiers) values ($1, current_date + 30, $2, $3::jsonb)",
    [id, total, tiers]
  );
  return id;
}
async function newUsers(n) {
  const ids = Array.from({ length: n }, () => randomUUID());
  await admin.query("insert into auth.users (id) select unnest($1::uuid[])", [ids]);
  return ids;
}
async function confirmedRegistrations(runId, n) {
  const users = await newUsers(n);
  for (const u of users) {
    await admin.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [runId, u]);
  }
  return users;
}
async function client(userId) {
  const c = conn();
  await c.connect();
  await c.query("select set_config('request.jwt.claim.sub', $1, false)", [userId]);
  return c;
}
async function reserve(c, runId) {
  const t0 = performance.now();
  try {
    const r = await c.query("select * from public.reserve_seat($1)", [runId]);
    return { ok: true, fee: r.rows[0].fee, hold: r.rows[0].hold_id, ms: performance.now() - t0 };
  } catch (e) {
    return { ok: false, err: e.message, ms: performance.now() - t0 };
  }
}
// Fire all users at once: every connection is open first, then every query is
// sent in the same tick.
async function stampede(runId, users) {
  const clients = await Promise.all(users.map(client));
  const out = await Promise.all(clients.map((c) => reserve(c, runId)));
  await Promise.all(clients.map((c) => c.end()));
  return out;
}
const tally = (rs) => {
  const t = {};
  for (const r of rs) {
    const k = r.ok ? `Rs${r.fee}` : r.err;
    t[k] = (t[k] ?? 0) + 1;
  }
  return t;
};
const pct = (arr, p) => arr.slice().sort((a, b) => a - b)[Math.min(arr.length - 1, Math.floor((p / 100) * arr.length))];
const count = async (sql, args) => Number((await admin.query(sql, args)).rows[0].n);

// ── S1: 200 people hit an 80-seat run at the same instant ───────────────────
{
  console.log("S1  200 simultaneous claims on an 80-seat run (tiers 20/40/20)");
  const run = await newRun();
  const users = await newUsers(200);
  const t0 = performance.now();
  const rs = await stampede(run, users);
  const wall = performance.now() - t0;
  const t = tally(rs);
  const holds = await count("select count(*) n from public.seat_holds where run_id=$1", [run]);
  check("exactly 20 seats at Rs99", t.Rs99 === 20, JSON.stringify(t));
  check("exactly 40 seats at Rs129", t.Rs129 === 40);
  check("exactly 20 seats at Rs149", t.Rs149 === 20);
  check("the other 120 were told run_full", Object.entries(t).filter(([k]) => k.includes("run_full")).reduce((a, [, v]) => a + v, 0) === 120);
  check("80 live holds, never more", holds === 80, `holds=${holds}`);
  const lat = rs.map((r) => r.ms);
  results.scenarios.push({
    id: "S1", clients: 200, seats: 80, tally: t, holds, wallMs: Math.round(wall),
    latencyMs: { p50: Math.round(pct(lat, 50)), p95: Math.round(pct(lat, 95)), max: Math.round(Math.max(...lat)) },
  });

  // ── S9: all 80 holders pay at once; the 81st is refused ──
  console.log("\nS9  all 80 holders pay at the same time");
  const holders = rs.map((r, i) => ({ r, u: users[i] })).filter((x) => x.r.ok);
  const payers = await Promise.all(holders.map((h) => client(h.u)));
  const paid = await Promise.all(
    payers.map(async (c, i) => {
      try {
        await c.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [run, holders[i].u]);
        return "ok";
      } catch (e) { return e.message; }
    })
  );
  await Promise.all(payers.map((c) => c.end()));
  const regs = await count("select count(*) n from public.registrations where run_id=$1", [run]);
  const left = await count("select count(*) n from public.seat_holds where run_id=$1", [run]);
  check("80 registrations created, none refused", paid.every((x) => x === "ok") && regs === 80, `registrations=${regs}`);
  check("every hold released after its payment", left === 0, `holds left=${left}`);
  const late = (await newUsers(1))[0];
  const lc = await client(late);
  const lr = await reserve(lc, run);
  await lc.end();
  check("the 81st person is told run_full", !lr.ok && lr.err.includes("run_full"));
  results.scenarios.push({ id: "S9", registrations: regs, holdsLeft: left, eightyFirst: lr.ok ? "got a seat" : "run_full" });
}

// ── S2: 19 paid, ten people race for the last Rs99 seat ─────────────────────
let s2 = {};
{
  console.log("\nS2  19 seats paid, 10 people race for the last Rs99 seat");
  const run = await newRun();
  await confirmedRegistrations(run, 19);
  const users = await newUsers(10);
  const rs = await stampede(run, users);
  const t = tally(rs);
  check("exactly one person gets Rs99", t.Rs99 === 1, JSON.stringify(t));
  check("the other nine get Rs129", t.Rs129 === 9);
  s2 = { run, users, rs };
  results.scenarios.push({ id: "S2", confirmedBefore: 19, claimants: 10, tally: t });
}

// ── S3: an abandoned cheap seat ──────────────────────────────────────────────
{
  console.log("\nS3  the Rs99 holder abandons checkout (hold expires)");
  // (a) nine other people are already queued behind them
  const winnerIdx = s2.rs.findIndex((r) => r.ok && r.fee === 99);
  await admin.query("update public.seat_holds set expires_at = now() - interval '1 second' where id = $1", [s2.rs[winnerIdx].hold]);
  const [next] = await newUsers(1);
  const c = await client(next);
  const r = await reserve(c, s2.run);
  await c.end();
  check("(a) with nine holds queued behind, the next claimant pays Rs129, not Rs99", r.ok && r.fee === 129, r.ok ? "fee=" + r.fee : r.err);
  // (b) nobody else is holding a seat
  const run = await newRun();
  await confirmedRegistrations(run, 19);
  const [lone, after] = await newUsers(2);
  const cl = await client(lone);
  const rl = await reserve(cl, run);
  await admin.query("update public.seat_holds set expires_at = now() - interval '1 second' where id = $1", [rl.hold]);
  const ca = await client(after);
  const ra = await reserve(ca, run);
  await cl.end(); await ca.end();
  check("(b) with nobody queued behind, the seat is offered at Rs99 again", rl.fee === 99 && ra.ok && ra.fee === 99, ra.ok ? "fee=" + ra.fee : ra.err);
  results.scenarios.push({ id: "S3", withNineQueued: r.ok ? r.fee : r.err, withNobodyQueued: ra.ok ? ra.fee : ra.err });
}

// ── S4: retries and double clicks keep the same seat and price ───────────────
{
  console.log("\nS4  double click / reopened checkout keeps the same seat and price");
  const run = await newRun();
  await confirmedRegistrations(run, 19);
  const [a, ...others] = await newUsers(4);
  const ca = await client(a);
  const first = await reserve(ca, run);
  const rest = await stampede(run, others); // three more people queue behind
  const again = await reserve(ca, run);     // A retries after they all claimed
  await ca.end();
  check("first claim is Rs99", first.ok && first.fee === 99);
  check("retry returns the same hold and the same Rs99", again.ok && again.hold === first.hold && again.fee === 99);
  check("the three people behind got Rs129", tally(rest).Rs129 === 3, JSON.stringify(tally(rest)));
  const holdsForA = await count("select count(*) n from public.seat_holds where run_id=$1 and user_id=$2", [run, a]);
  check("still only one hold for A", holdsForA === 1);
  results.scenarios.push({ id: "S4", firstFee: first.fee, retryFee: again.ok ? again.fee : again.err, sameHold: again.hold === first.hold, holdsForA });
}

// ── S5: pay after the hold expired ───────────────────────────────────────────
{
  console.log("\nS5  paying after your hold expired");
  const run = await newRun();
  await confirmedRegistrations(run, 79);            // one seat left
  const [a, b] = await newUsers(2);
  const ca = await client(a);
  const ra = await reserve(ca, run);                // A holds the last seat
  await admin.query("update public.seat_holds set expires_at = now() - interval '1 second' where id=$1", [ra.hold]);
  const cb = await client(b);
  const rb = await reserve(cb, run);                // B takes the freed seat
  let lateInsert = "ok";
  try { await ca.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [run, a]); }
  catch (e) { lateInsert = e.message; }
  check("B got the freed seat", rb.ok);
  check("A's late payment is refused with run_full (the app then refunds)", lateInsert.includes("run_full"), lateInsert);
  // and when nobody else wants the seat, a late payer is fine:
  const run2 = await newRun();
  await confirmedRegistrations(run2, 10);
  const [c2] = await newUsers(1);
  const cc = await client(c2);
  const rc = await reserve(cc, run2);
  await admin.query("update public.seat_holds set expires_at = now() - interval '1 second' where id=$1", [rc.hold]);
  let ok2 = "ok";
  try { await cc.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [run2, c2]); } catch (e) { ok2 = e.message; }
  check("a late payer is still accepted when the seat is free", ok2 === "ok", ok2);
  await ca.end(); await cb.end(); await cc.end();
  results.scenarios.push({ id: "S5", lateWhenFull: lateInsert.includes("run_full") ? "refused (run_full)" : lateInsert, lateWhenFree: ok2 });
}

// ── S6: the database trigger holds even with no reservation at all ───────────
{
  console.log("\nS6  40 direct registration inserts (webhook/reconcile/free RSVP) into 10 free seats");
  const run = await newRun(50);
  await confirmedRegistrations(run, 40);
  const users = await newUsers(40);
  const cs = await Promise.all(users.map(client));
  const outs = await Promise.all(cs.map(async (c, i) => {
    try { await c.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [run, users[i]]); return "ok"; }
    catch (e) { return e.message; }
  }));
  await Promise.all(cs.map((c) => c.end()));
  const okCount = outs.filter((x) => x === "ok").length;
  const total = await count("select count(*) n from public.registrations where run_id=$1", [run]);
  check("exactly 10 inserts succeeded", okCount === 10, `ok=${okCount}`);
  check("registrations never exceed the cap", total === 50, `total=${total}`);
  results.scenarios.push({ id: "S6", attempts: 40, freeSeats: 10, succeeded: okCount, total });
}

// ── S7: verify call and webhook fulfil the same payment together ─────────────
{
  console.log("\nS7  verify + webhook fulfil the same payment at the same moment");
  const run = await newRun();
  const [u] = await newUsers(1);
  const [c1, c2] = await Promise.all([client(u), client(u)]);
  const outs = await Promise.all([c1, c2].map(async (c) => {
    try { await c.query("insert into public.registrations (run_id, user_id, paid) values ($1,$2,true)", [run, u]); return "ok"; }
    catch (e) { return e.code; }
  }));
  await c1.end(); await c2.end();
  const total = await count("select count(*) n from public.registrations where run_id=$1 and user_id=$2", [run, u]);
  check("one succeeds, the other gets the unique-violation (23505)", outs.filter((x) => x === "ok").length === 1 && outs.includes("23505"), JSON.stringify(outs));
  check("exactly one ticket exists", total === 1);
  results.scenarios.push({ id: "S7", outcomes: outs, tickets: total });
}

// ── S8: repeat the stampede to see whether the numbers are stable ────────────
{
  console.log("\nS8  repeat the 200-person stampede 20 times");
  let allGood = true;
  const walls = [];
  for (let i = 0; i < 20; i++) {
    const run = await newRun();
    const users = await newUsers(200);
    const t0 = performance.now();
    const rs = await stampede(run, users);
    walls.push(performance.now() - t0);
    const t = tally(rs);
    const holds = await count("select count(*) n from public.seat_holds where run_id=$1", [run]);
    if (!(t.Rs99 === 20 && t.Rs129 === 40 && t.Rs149 === 20 && holds === 80)) { allGood = false; console.log("  bad run", i, JSON.stringify(t), holds); }
  }
  check("20 out of 20 stampedes gave exactly 20 / 40 / 20 with 80 holds", allGood);
  results.scenarios.push({ id: "S8", repeats: 20, allExact: allGood, wallMs: { p50: Math.round(pct(walls, 50)), max: Math.round(Math.max(...walls)) } });
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} CHECK(S) FAILED`);
results.failures = failures;
fs.writeFileSync("./results.json", JSON.stringify(results, null, 2));
await admin.end();
await server.stop();
process.exit(failures ? 1 : 0);
