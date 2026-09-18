"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User as SupabaseUser } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";

type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
};
type Registration = {
  id: string;
  runId: string;
  bibNumber: string;
  paid: boolean;
  createdAt: string;
  checkedInAt: string | null;
  startedAt: string | null;
  finishedAt: string | null;
};

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  signInWithPassword: (
    email: string,
    password: string
  ) => Promise<{ error: string | null }>;
  signUpWithPassword: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signInWithGoogleIdToken: (
    idToken: string,
    nonce: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
};

type RegistrationsContextValue = {
  registrations: Registration[];
  isRegistered: (runId: string) => boolean;
  register: (runId: string) => Promise<Registration>;
  addRegistration: (entry: Registration) => void;
  refreshRegistrations: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const RegistrationsContext = createContext<RegistrationsContextValue | null>(
  null
);

const REGISTRATION_COLUMNS =
  "id, run_id, bib_number, paid, created_at, checked_in_at, started_at, finished_at";

function mapRegistration(r: {
  id: string;
  run_id: string;
  bib_number: string;
  paid: boolean;
  created_at: string;
  checked_in_at: string | null;
  started_at: string | null;
  finished_at: string | null;
}): Registration {
  return {
    id: r.id,
    runId: r.run_id,
    bibNumber: r.bib_number,
    paid: r.paid,
    createdAt: r.created_at,
    checkedInAt: r.checked_in_at,
    startedAt: r.started_at,
    finishedAt: r.finished_at,
  };
}

function randomBib() {
  return `V-${Math.floor(1000 + Math.random() * 8999)}`;
}

function toUser(supabaseUser: SupabaseUser | null | undefined): User | null {
  if (!supabaseUser) return null;
  const name =
    (supabaseUser.user_metadata?.name as string | undefined) ||
    supabaseUser.email?.split("@")[0] ||
    "Runner";
  const avatarUrl =
    (supabaseUser.user_metadata?.avatar_url as string | undefined) ||
    (supabaseUser.user_metadata?.picture as string | undefined) ||
    null;
  return { id: supabaseUser.id, name, email: supabaseUser.email ?? "", avatarUrl };
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState<User | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [ready, setReady] = useState(false);

  const loadRegistrations = useCallback(
    async (userId: string) => {
      const { data } = await supabase
        .from("registrations")
        .select(REGISTRATION_COLUMNS)
        .eq("user_id", userId);
      setRegistrations((data ?? []).map(mapRegistration));
    },
    [supabase]
  );

  const refreshRegistrations = useCallback(async () => {
    if (user) await loadRegistrations(user.id);
  }, [user, loadRegistrations]);

  // Poll while a runner is checked in but waiting on the admin to start the
  // run, or once it's running, so "ready" flips to a live timer and a live
  // timer flips to "finished" without the runner having to reload.
  const hasActiveRace = registrations.some(
    (r) => (r.checkedInAt || r.startedAt) && !r.finishedAt
  );
  useEffect(() => {
    if (!hasActiveRace) return;
    const id = setInterval(refreshRegistrations, 15000);
    return () => clearInterval(id);
  }, [hasActiveRace, refreshRegistrations]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const nextUser = toUser(session?.user);
      setUser(nextUser);
      setReady(true);
      if (nextUser) loadRegistrations(nextUser.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session: Session | null) => {
      const nextUser = toUser(session?.user);
      setUser(nextUser);
      if (nextUser) {
        loadRegistrations(nextUser.id);
        if (event === "SIGNED_IN") {
          // Idempotent server-side (profiles.welcome_email_sent) — safe to
          // call on every login, not just a brand-new account.
          fetch("/api/emails/welcome", { method: "POST" }).catch(() => {});
        }
      } else {
        setRegistrations([]);
      }
    });

    return () => subscription.unsubscribe();
  }, [supabase, loadRegistrations]);

  const signInWithPassword = useCallback(
    async (email: string, password: string) => {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      return { error: error?.message ?? null };
    },
    [supabase]
  );

  const signUpWithPassword = useCallback(
    async (name: string, email: string, password: string) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      });
      // With email confirmation required, signUp succeeds but returns no
      // session until the user clicks the confirmation link.
      return {
        error: error?.message ?? null,
        needsConfirmation: !error && !data.session,
      };
    },
    [supabase]
  );

  const signInWithGoogleIdToken = useCallback(
    async (idToken: string, nonce: string) => {
      const { error } = await supabase.auth.signInWithIdToken({
        provider: "google",
        token: idToken,
        nonce,
      });
      return { error: error?.message ?? null };
    },
    [supabase]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, [supabase]);

  const isRegistered = useCallback(
    (runId: string) => registrations.some((r) => r.runId === runId),
    [registrations]
  );

  const addRegistration = useCallback((entry: Registration) => {
    setRegistrations((prev) => [
      ...prev.filter((r) => r.runId !== entry.runId),
      entry,
    ]);
  }, []);

  // Free RSVPs only — paid runs go through /api/payments/verify, which
  // inserts the registration server-side only after checking the Razorpay
  // signature, then the caller hands the result to addRegistration.
  const register = useCallback(
    async (runId: string) => {
      if (!user) throw new Error("Must be signed in to register");
      const bibNumber = randomBib();
      const { data, error } = await supabase
        .from("registrations")
        .insert({
          run_id: runId,
          user_id: user.id,
          user_email: user.email,
          bib_number: bibNumber,
          paid: false,
        })
        .select(REGISTRATION_COLUMNS)
        .single();
      if (error) throw error;
      const entry = mapRegistration(data);
      addRegistration(entry);
      // Fire-and-forget: the registration already succeeded, so an email
      // hiccup shouldn't block the UI or the caller.
      fetch("/api/emails/ticket-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      }).catch(() => {});
      return entry;
    },
    [supabase, user, addRegistration]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        signInWithPassword,
        signUpWithPassword,
        signInWithGoogleIdToken,
        signOut,
      }}
    >
      <RegistrationsContext.Provider
        value={{
          registrations,
          isRegistered,
          register,
          addRegistration,
          refreshRegistrations,
        }}
      >
        {children}
      </RegistrationsContext.Provider>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AppProviders");
  return ctx;
}

export function useRegistrations() {
  const ctx = useContext(RegistrationsContext);
  if (!ctx)
    throw new Error("useRegistrations must be used within AppProviders");
  return ctx;
}
