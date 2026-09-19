// Mirrors the `admins` table in Supabase — kept in sync manually. Used for
// client-side UI gating only; the actual security boundary is the RLS
// policies driven by that table plus the server-side check in
// src/app/admin/page.tsx.
export const ADMIN_EMAILS = [
  "patilsmit2006@gmail.com",
  "admin2@example.com",
  "admin3@example.com",
];
