"use client";

import { Suspense, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, User, ArrowRight } from "lucide-react";
import LogoMark from "@/components/ui/LogoMark";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import GrainOverlay from "@/components/ui/GrainOverlay";
import { useAuth } from "@/lib/store";

type Mode = "signin" | "signup";

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthForm />
    </Suspense>
  );
}

function AuthForm() {
  const [mode, setMode] = useState<Mode>("signin");
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { signInWithPassword, signUpWithPassword, signInWithGoogle } =
    useAuth();
  const next = searchParams.get("next") || "/profile";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } =
      mode === "signin"
        ? await signInWithPassword(email, password)
        : await signUpWithPassword(name, email, password);
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    router.push(next);
  }

  async function handleGoogle() {
    setError(null);
    setLoading(true);
    const { error } = await signInWithGoogle();
    if (error) {
      setLoading(false);
      setError(error);
    }
  }

  return (
    <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-brick px-6 py-12 text-cream sm:px-8">
      <GrainOverlay />

      <div className="relative z-10 mx-auto w-full max-w-sm">
        <div className="flex flex-col items-center">
          <LogoMark color="cream" className="h-14 w-14" />
          <h1 className="mt-4 font-display text-3xl tracking-wide">VERVE</h1>
          <p className="mt-1 text-sm text-cream/70">Run Club</p>
        </div>

        <div className="mt-8 flex rounded-full bg-ink/20 p-1">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`relative flex-1 rounded-full py-2.5 text-sm font-semibold uppercase tracking-wide transition-colors ${
                mode === m ? "text-ink" : "text-cream/70"
              }`}
            >
              {mode === m && (
                <motion.div
                  layoutId="auth-tab"
                  className="absolute inset-0 rounded-full bg-cream"
                  transition={{ type: "spring", duration: 0.4, bounce: 0.15 }}
                />
              )}
              <span className="relative z-10">
                {m === "signin" ? "Sign In" : "Sign Up"}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.form
            key={mode}
            initial={{ opacity: 0, x: mode === "signin" ? -12 : 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: mode === "signin" ? 12 : -12 }}
            transition={{ duration: 0.25 }}
            onSubmit={handleSubmit}
            className="mt-8 space-y-4"
          >
            {mode === "signup" && (
              <Field
                icon={User}
                type="text"
                placeholder="Full name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Field
              icon={Mail}
              type="email"
              placeholder="you@college.edu"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              icon={Lock}
              type="password"
              placeholder="Password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {error && (
              <p className="text-sm text-cream/90 bg-ink/20 rounded-lg px-3 py-2">
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="cream"
              size="lg"
              className="mt-2 w-full"
              disabled={loading}
            >
              {loading ? (
                <Spinner className="h-5 w-5" />
              ) : (
                <>
                  {mode === "signin" ? "Sign In" : "Create Account"}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </motion.form>
        </AnimatePresence>

        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-cream/20" />
          <span className="text-xs uppercase tracking-widest text-cream/50">
            or
          </span>
          <div className="h-px flex-1 bg-cream/20" />
        </div>

        <button
          onClick={handleGoogle}
          disabled={loading}
          className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-full bg-cream text-sm font-semibold text-ink transition-colors hover:bg-cream-dim disabled:opacity-60"
        >
          <GoogleIcon className="h-[18px] w-[18px]" />
          Continue with Google
        </button>

        <p className="mt-8 text-center text-xs text-cream/60">
          By continuing you agree to Verve Run Club&apos;s community
          guidelines.{" "}
          <Link href="/" className="underline underline-offset-2">
            Back home
          </Link>
        </p>
      </div>
    </div>
  );
}

function Field({
  icon: Icon,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <div className="flex h-12 items-center gap-3 rounded-xl border border-cream/25 bg-ink/15 px-4 focus-within:border-cream/60">
      <Icon className="h-[18px] w-[18px] shrink-0 text-cream/60" />
      <input
        {...props}
        className="w-full bg-transparent text-sm text-cream placeholder:text-cream/40 focus:outline-none"
      />
    </div>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.1 8 3l5.7-5.7C34.5 6 29.5 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3.1 0 5.8 1.1 8 3l5.7-5.7C34.5 6 29.5 4 24 4c-7.3 0-13.6 4.1-16.7 10.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.4 0 10.3-1.9 14-5.9l-6.5-5.4C29.6 34.4 27 35.4 24 35.4c-5.3 0-9.7-3.4-11.3-8.1l-6.6 5.1C9.9 39.6 16.4 44 24 44z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.2 5.7l6.5 5.4C41.4 36 44 30.4 44 24c0-1.3-.1-2.7-.4-3.5z"
      />
    </svg>
  );
}
