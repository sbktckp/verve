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
import { prepareAvatar } from "@/lib/avatar";

type User = {
  id: string;
  name: string;
  email: string;
  // effective picture: an uploaded one, else the Google one
  avatarUrl: string | null;
  googleAvatarUrl: string | null;
  avatarCustom: boolean;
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
  chosenDistanceKm: number | null;
  mentalHealthRating?: number | null;
};

// Extra runner details some runs ask for at registration.
export type RegistrationDetails = {
  fullName: string;
  rollNo: string;
  phone: string;
  hostelName: string;
  hostelEmail: string;
  mentalHealthRating: number | null; // optional 1-10, null = skipped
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
  updateAvatar: (file: File) => Promise<{ error: string | null }>;
  resetAvatar: () => Promise<{ error: string | null }>;
};

type RegistrationsContextValue = {
  registrations: Registration[];
  isRegistered: (runId: string) => boolean;
  register: (
    runId: string,
    details?: RegistrationDetails
  ) => Promise<Registration>;
  addRegistration: (entry: Registration) => void;
  refreshRegistrations: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const RegistrationsContext = createContext<RegistrationsContextValue | null>(
  null
);

const REGISTRATION_COLUMNS =
  "id, run_id, bib_number, paid, created_at, checked_in_at, started_at, finished_at, chosen_distance_km, mental_health_rating";

function mapRegistration(r: {
  id: string;
  run_id: string;
  bib_number: string;
  paid: boolean;
  created_at: string;
  checked_in_at: string | null;
  started_at: string | null;
  finished_at: string | null;
  chosen_distance_km: number | null;
  mental_health_rating?: number | null;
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
    chosenDistanceKm: r.chosen_distance_km,
    mentalHealthRating: r.mental_health_rating ?? null,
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
  return {
    id: supabaseUser.id,
    name,
    email: supabaseUser.email ?? "",
    avatarUrl,
    googleAvatarUrl: avatarUrl,
    avatarCustom: false,
  };
}

const AVATAR_BUCKET = "avatars";

function isValidAvatarUrl(url: string | null | undefined): url is string {
  return !!url && url.length <= 2048 && /^https:\/\//.test(url);
}

// Path of one of our own uploaded avatar files inside the bucket, or null
// for anything else (e.g. a Google URL).
function ownedAvatarPath(url: string | null, userId: string): string | null {
  if (!url) return null;
  const marker = `/${AVATAR_BUCKET}/`;
  const i = url.indexOf(marker);
  if (i === -1) return null;
  const path = decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
  return path.startsWith(`${userId}/`) ? path : null;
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

  // The picture shown across the app lives on profiles.avatar_url. The auth
  // session only knows the Google picture, so overlay the profile on top, and
  // keep the Google picture in sync unless the member uploaded their own.
  const loadProfile = useCallback(
    async (u: User) => {
      const { data, error } = await supabase
        .from("profiles")
        .select("avatar_url, avatar_custom")
        .eq("id", u.id)
        .maybeSingle();
      // Columns missing (migration not applied) or a transient error: keep
      // showing the Google picture from the session.
      if (error || !data) return;
      const custom = !!data.avatar_custom;
      let url: string | null = data.avatar_url ?? null;
      if (
        !custom &&
        isValidAvatarUrl(u.googleAvatarUrl) &&
        u.googleAvatarUrl !== url
      ) {
        const { error: syncError } = await supabase
          .from("profiles")
          .update({ avatar_url: u.googleAvatarUrl })
          .eq("id", u.id);
        if (!syncError) url = u.googleAvatarUrl;
      }
      setUser((prev) =>
        prev && prev.id === u.id
          ? {
              ...prev,
              avatarUrl: url ?? prev.googleAvatarUrl,
              avatarCustom: custom,
            }
          : prev
      );
    },
    [supabase]
  );

  // Auth events re-emit the session (token refresh etc.); keep the profile
  // picture we already resolved rather than reverting to the Google one.
  const applyAuthUser = useCallback((next: User | null) => {
    setUser((prev) =>
      next && prev && prev.id === next.id
        ? { ...next, avatarUrl: prev.avatarUrl, avatarCustom: prev.avatarCustom }
        : next
    );
  }, []);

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
      applyAuthUser(nextUser);
      setReady(true);
      if (nextUser) {
        loadRegistrations(nextUser.id);
        loadProfile(nextUser);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session: Session | null) => {
      const nextUser = toUser(session?.user);
      applyAuthUser(nextUser);
      if (nextUser) {
        loadRegistrations(nextUser.id);
        loadProfile(nextUser);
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
  }, [supabase, loadRegistrations, loadProfile, applyAuthUser]);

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

  const updateAvatar = useCallback(
    async (file: File) => {
      if (!user) return { error: "Sign in first." };
      let blob: Blob;
      try {
        blob = await prepareAvatar(file);
      } catch (e) {
        return { error: e instanceof Error ? e.message : "Invalid image." };
      }

      const path = `${user.id}/avatar-${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from(AVATAR_BUCKET)
        .upload(path, blob, {
          contentType: "image/jpeg",
          cacheControl: "31536000",
        });
      if (uploadError) return { error: uploadError.message };

      const { data: pub } = supabase.storage
        .from(AVATAR_BUCKET)
        .getPublicUrl(path);
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: pub.publicUrl, avatar_custom: true })
        .eq("id", user.id);
      if (updateError) {
        // Don't leave an orphaned file behind.
        await supabase.storage.from(AVATAR_BUCKET).remove([path]);
        return { error: updateError.message };
      }

      const oldPath = ownedAvatarPath(user.avatarUrl, user.id);
      if (oldPath && oldPath !== path) {
        // Best effort: the new picture is already saved.
        await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
      }
      setUser((prev) =>
        prev ? { ...prev, avatarUrl: pub.publicUrl, avatarCustom: true } : prev
      );
      return { error: null };
    },
    [supabase, user]
  );

  const resetAvatar = useCallback(async () => {
    if (!user) return { error: "Sign in first." };
    const google = isValidAvatarUrl(user.googleAvatarUrl)
      ? user.googleAvatarUrl
      : null;
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: google, avatar_custom: false })
      .eq("id", user.id);
    if (error) return { error: error.message };
    const oldPath = ownedAvatarPath(user.avatarUrl, user.id);
    if (oldPath) await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
    setUser((prev) =>
      prev ? { ...prev, avatarUrl: google, avatarCustom: false } : prev
    );
    return { error: null };
  }, [supabase, user]);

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
    async (runId: string, details?: RegistrationDetails) => {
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
          ...(details && {
            full_name: details.fullName,
            roll_no: details.rollNo,
            phone: details.phone,
            hostel_name: details.hostelName,
            hostel_email: details.hostelEmail,
            mental_health_rating: details.mentalHealthRating,
          }),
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
        updateAvatar,
        resetAvatar,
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
