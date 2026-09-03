"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { tickets as seedTickets } from "./mock-data";

type User = { name: string; email: string };
type Registration = {
  runId: string;
  bibNumber: string;
  paid: boolean;
  createdAt: string;
};

type AuthContextValue = {
  user: User | null;
  ready: boolean;
  signIn: (user?: Partial<User>) => void;
  signOut: () => void;
};

type RegistrationsContextValue = {
  registrations: Registration[];
  isRegistered: (runId: string) => boolean;
  register: (runId: string, paid: boolean) => Registration;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const RegistrationsContext = createContext<RegistrationsContextValue | null>(
  null
);

const AUTH_KEY = "verve_user";
const REG_KEY = "verve_registrations";

function seedRegistrations(): Registration[] {
  return seedTickets.map((t) => ({
    runId: t.runId,
    bibNumber: t.bibNumber,
    paid: true,
    createdAt: "2026-08-20",
  }));
}

function randomBib() {
  return `V-${Math.floor(1000 + Math.random() * 8999)}`;
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect --
       One-time hydration from localStorage, which doesn't exist during SSR —
       this has to run post-mount, so the usual "don't setState in an effect"
       guidance doesn't apply here. */
    try {
      const rawUser = localStorage.getItem(AUTH_KEY);
      const rawReg = localStorage.getItem(REG_KEY);
      setUser(rawUser ? JSON.parse(rawUser) : null);
      setRegistrations(rawReg ? JSON.parse(rawReg) : seedRegistrations());
    } catch {
      setRegistrations(seedRegistrations());
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const signIn = useCallback((partial?: Partial<User>) => {
    const next: User = {
      name: partial?.name || "Alex Runner",
      email: partial?.email || "alex@college.edu",
    };
    setUser(next);
    localStorage.setItem(AUTH_KEY, JSON.stringify(next));
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  }, []);

  const isRegistered = useCallback(
    (runId: string) => registrations.some((r) => r.runId === runId),
    [registrations]
  );

  const register = useCallback((runId: string, paid: boolean) => {
    const entry: Registration = {
      runId,
      bibNumber: randomBib(),
      paid,
      createdAt: new Date().toISOString(),
    };
    setRegistrations((prev) => {
      const next = [...prev.filter((r) => r.runId !== runId), entry];
      localStorage.setItem(REG_KEY, JSON.stringify(next));
      return next;
    });
    return entry;
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, signIn, signOut }}>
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
