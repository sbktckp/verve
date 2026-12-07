"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/store";

// Whether the signed-in user is an admin. Asks the server so the admin list
// stays out of the client bundle. Only hides or shows UI: every admin page
// and API route checks again on the server.
export function useIsAdmin(): boolean {
  const { user } = useAuth();
  const email = user?.email;
  // The answer is stored with the email it was fetched for, so signing out or
  // switching accounts never shows a stale "admin" result.
  const [result, setResult] = useState<{ email: string; admin: boolean } | null>(null);

  useEffect(() => {
    if (!email) return;
    let cancelled = false;
    fetch("/api/admin/me", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { admin: false }))
      .then((data: { admin?: boolean }) => {
        if (!cancelled) setResult({ email, admin: data.admin === true });
      })
      .catch(() => {
        if (!cancelled) setResult({ email, admin: false });
      });
    return () => {
      cancelled = true;
    };
  }, [email]);

  return !!email && result?.email === email && result.admin;
}
