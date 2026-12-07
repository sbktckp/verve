// Admin allowlist for the app's own gates (admin pages and /api/admin routes).
// It is read from the server-only ADMIN_EMAILS environment variable, a
// comma-separated list, so no personal addresses live in the repository.
// Never import this from a client component: in the browser the variable is
// undefined and the list is empty. Client UI asks /api/admin/me instead (see
// src/lib/useIsAdmin.ts).
//
// The database has its own allowlist, the `admins` table read by
// private.is_admin(), which drives the RLS policies. Keep the two in sync.
export const ADMIN_EMAILS: string[] = (process.env.ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim())
  .filter(Boolean);

export function isAdminEmail(email: string | null | undefined): boolean {
  return !!email && ADMIN_EMAILS.includes(email);
}
