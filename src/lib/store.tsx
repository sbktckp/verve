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
  runId: string;
  bibNumber: string;
  paid: boolean;
  createdAt: string;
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
  register: (runId: string, paid: boolean) => Promise<Registration>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const RegistrationsContext = createContext<RegistrationsContextValue | null>(
  null
);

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
        .select("run_id, bib_number, paid, created_at")
        .eq("user_id", userId);
      setRegistrations(
        (data ?? []).map((r) => ({
          runId: r.run_id,
          bibNumber: r.bib_number,
          paid: r.paid,
          createdAt: r.created_at,
        }))
      );
    },
    [supabase]
  );

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const nextUser = toUser(session?.user);
      setUser(nextUser);
      setReady(true);
      if (nextUser) loadRegistrations(nextUser.id);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session: Session | null) => {
      const nextUser = toUser(session?.user);
      setUser(nextUser);
      if (nextUser) {
        loadRegistrations(nextUser.id);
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

  const register = useCallback(
    async (runId: string, paid: boolean) => {
      if (!user) throw new Error("Must be signed in to register");
      const bibNumber = randomBib();
      const { data, error } = await supabase
        .from("registrations")
        .insert({ run_id: runId, user_id: user.id, bib_number: bibNumber, paid })
        .select("run_id, bib_number, paid, created_at")
        .single();
      if (error) throw error;
      const entry: Registration = {
        runId: data.run_id,
        bibNumber: data.bib_number,
        paid: data.paid,
        createdAt: data.created_at,
      };
      setRegistrations((prev) => [
        ...prev.filter((r) => r.runId !== runId),
        entry,
      ]);
      // Fire-and-forget: the registration already succeeded, so an email
      // hiccup shouldn't block the UI or the caller.
      fetch("/api/emails/ticket-confirmation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      }).catch(() => {});
      return entry;
    },
    [supabase, user]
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
        value={{ registrations, isRegistered, register }}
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
