"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, ArrowRight, CheckCircle2, AlertCircle } from "lucide-react";
import LogoMark from "@/components/ui/LogoMark";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import GrainOverlay from "@/components/ui/GrainOverlay";
import { createClient } from "@/lib/supabase/client";
import { useAuth } from "@/lib/store";

// Opened from the reset-password email. /auth/confirm has already verified the
// link and signed the person in, so all that is left is choosing a password.
export default function ResetPasswordPage() {
  const { user, ready } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setLoading(true);
    const { error } = await createClient().auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
  }

  return (
    <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-brick px-6 py-12 text-cream sm:px-8">
      <GrainOverlay />
      <div className="relative z-10 mx-auto w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <LogoMark color="cream" className="h-14 w-14" />

          {!ready ? (
            <Spinner className="mt-10 h-8 w-8" />
          ) : done ? (
            <>
              <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-cream/15">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h1 className="mt-4 font-display text-3xl tracking-wide">
                Password updated
              </h1>
              <p className="mt-2 text-sm text-cream/70">
                You&apos;re signed in with your new password.
              </p>
              <Button href="/runs" variant="cream" size="lg" className="mt-8 w-full">
                Find a run <ArrowRight className="h-4 w-4" />
              </Button>
            </>
          ) : !user ? (
            <>
              <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-cream/15">
                <AlertCircle className="h-7 w-7" />
              </div>
              <h1 className="mt-4 font-display text-3xl tracking-wide">
                Link expired
              </h1>
              <p className="mt-2 text-sm text-cream/70">
                This reset link has expired or was already used. Request a new
                one from the sign-in page.
              </p>
              <Button href="/auth" variant="cream" size="lg" className="mt-8 w-full">
                Back to sign in
              </Button>
            </>
          ) : (
            <>
              <h1 className="mt-4 font-display text-3xl tracking-wide">
                Set a new password
              </h1>
              <p className="mt-2 text-sm text-cream/70">
                Choose something you&apos;ll remember. At least 6 characters.
              </p>

              <form
                onSubmit={handleSubmit}
                className="mt-8 w-full space-y-4 text-left"
              >
                <PasswordField
                  label="New password"
                  autoComplete="new-password"
                  value={password}
                  onChange={setPassword}
                  autoFocus
                />
                <PasswordField
                  label="Confirm new password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={setConfirm}
                />
                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-ink/20 px-3 py-2 text-sm text-cream/90"
                  >
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  variant="cream"
                  size="lg"
                  className="w-full"
                  disabled={loading}
                >
                  {loading ? (
                    <Spinner className="h-5 w-5" />
                  ) : (
                    <>
                      Update password <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </>
          )}

          <p className="mt-6 text-xs text-cream/60">
            <Link href="/" className="underline underline-offset-2">
              Back home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
  autoFocus?: boolean;
}) {
  return (
    <div className="flex h-12 items-center gap-3 rounded-xl border border-cream/25 bg-ink/15 px-4 focus-within:border-cream/60">
      <Lock className="h-[18px] w-[18px] shrink-0 text-cream/60" />
      <input
        type="password"
        required
        minLength={6}
        aria-label={label}
        placeholder={label}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-transparent text-sm text-cream placeholder:text-cream/40 focus:outline-none"
      />
    </div>
  );
}
