"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import Script from "next/script";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, User, ArrowRight, MailCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import LogoMark from "@/components/ui/LogoMark";
import Button from "@/components/ui/Button";
import Spinner from "@/components/ui/Spinner";
import GrainOverlay from "@/components/ui/GrainOverlay";
import { useAuth } from "@/lib/store";

type Mode = "signin" | "signup";

const ERR_INVALID =
  "That email and password don't match. New to Verve? You may need to sign up first.";
const ERR_UNCONFIRMED =
  "Your email isn't confirmed yet. Check your inbox for the link, or resend it.";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
            nonce: string;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              type?: string;
              theme?: string;
              size?: string;
              shape?: string;
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

// Ties this specific sign-in attempt's ID token to a value only this page
// generated, per Supabase's recommended ID-token flow.
async function generateNonce(): Promise<[string, string]> {
  const nonce = crypto.randomUUID();
  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(nonce)
  );
  const hashedNonce = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return [nonce, hashedNonce];
}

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
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSentTo, setConfirmationSentTo] = useState<string | null>(
    null
  );
  const [forgotMode, setForgotMode] = useState(false);
  const [resetSentTo, setResetSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [gsiReady, setGsiReady] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, ready, signInWithPassword, signUpWithPassword, signInWithGoogleIdToken } =
    useAuth();
  const next = searchParams.get("next") || "/profile";
  const linkProblem = searchParams.get("error");
  const googleButtonRef = useRef<HTMLDivElement>(null);
  const nonceRef = useRef("");

  useEffect(() => {
    if (ready && user) router.replace(next);
  }, [ready, user, next, router]);

  useEffect(() => {
    if (!gsiReady || !GOOGLE_CLIENT_ID || !window.google) return;
    let cancelled = false;

    generateNonce().then(([nonce, hashedNonce]) => {
      if (cancelled || !window.google) return;
      nonceRef.current = nonce;
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        nonce: hashedNonce,
        use_fedcm_for_prompt: true,
        callback: async (response) => {
          setError(null);
          setLoading(true);
          const { error } = await signInWithGoogleIdToken(
            response.credential,
            nonceRef.current
          );
          setLoading(false);
          if (error) {
            setError(error);
            return;
          }
          router.push(next);
        },
      });
      if (googleButtonRef.current) {
        window.google.accounts.id.renderButton(googleButtonRef.current, {
          type: "standard",
          theme: "filled_white",
          size: "large",
          shape: "pill",
          width: 340,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [gsiReady, next, router, signInWithGoogleIdToken]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function sendResetLink(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);
    setLoading(true);
    // Supabase answers the same whether or not the address has an account, so
    // this screen never reveals who is registered.
    const { error } = await createClient().auth.resetPasswordForEmail(email);
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setResetSentTo(email);
    setCooldown(60);
  }

  // From the sign-in screen: the account exists but was never confirmed.
  async function resendForUnconfirmed() {
    setLoading(true);
    const { error } = await createClient().auth.resend({
      type: "signup",
      email,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setError(null);
    setConfirmationSentTo(email);
    setCooldown(60);
  }

  async function resendConfirmation() {
    if (!confirmationSentTo || cooldown > 0) return;
    setError(null);
    const { error } = await createClient().auth.resend({
      type: "signup",
      email: confirmationSentTo,
    });
    if (error) {
      setError(error.message);
      return;
    }
    setCooldown(60);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (mode === "signin") {
      const { error } = await signInWithPassword(email, password);
      setLoading(false);
      if (error) {
        const msg = error.toLowerCase();
        if (msg.includes("email not confirmed")) setError(ERR_UNCONFIRMED);
        else if (msg.includes("invalid login credentials")) setError(ERR_INVALID);
        else setError(error);
        return;
      }
      router.push(next);
      return;
    }

    const { error, needsConfirmation } = await signUpWithPassword(
      name,
      email,
      password
    );
    setLoading(false);
    if (error) {
      setError(error);
      return;
    }
    if (needsConfirmation) {
      setConfirmationSentTo(email);
      setCooldown(60);
      return;
    }
    router.push(next);
  }

  if (ready && user) return null;

  if (confirmationSentTo || resetSentTo) {
    const isReset = !!resetSentTo;
    const sentTo = (isReset ? resetSentTo : confirmationSentTo) as string;
    return (
      <MailSent
        title={isReset ? "Check your inbox" : "Confirm your email, almost there"}
        sentTo={sentTo}
        body={
          isReset
            ? "If an account exists for this address, a reset link is on its way. It expires in 1 hour."
            : "Tap the link inside and you'll be signed in automatically."
        }
        cooldown={cooldown}
        error={error}
        onResend={isReset ? () => sendResetLink() : resendConfirmation}
        onBack={() => {
          setConfirmationSentTo(null);
          setResetSentTo(null);
          setForgotMode(false);
          setError(null);
          setMode("signin");
        }}
      />
    );
  }

  if (forgotMode) {
    return (
      <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-brick px-6 py-12 text-cream sm:px-8">
        <GrainOverlay />
        <div className="relative z-10 mx-auto w-full max-w-sm">
          <div className="flex flex-col items-center text-center">
            <LogoMark color="cream" className="h-14 w-14" />
            <h1 className="mt-4 font-display text-3xl tracking-wide">
              Forgot your password?
            </h1>
            <p className="mt-2 text-sm text-cream/70">
              No stress. Enter your email and we&apos;ll send you a link to
              set a new one.
            </p>
          </div>

          <form onSubmit={sendResetLink} className="mt-8 space-y-4">
            <Field
              icon={Mail}
              type="email"
              placeholder="you@email.com"
              aria-label="Email address"
              autoComplete="email"
              required
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {error && (
              <p
                role="alert"
                className="text-sm text-cream/90 bg-ink/20 rounded-lg px-3 py-2"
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
                  Send reset link <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-xs text-cream/60">
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setError(null);
              }}
              className="underline underline-offset-2"
            >
              Back to sign in
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-brick px-6 py-12 text-cream sm:px-8">
      <GrainOverlay />
      <Script
        src="https://accounts.google.com/gsi/client"
        strategy="afterInteractive"
        onReady={() => setGsiReady(true)}
      />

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
                aria-label="Full name"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            )}
            <Field
              icon={Mail}
              type="email"
              placeholder="you@email.com"
              aria-label="Email address"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              icon={Lock}
              type="password"
              placeholder="Password"
              aria-label="Password"
              autoComplete={mode === "signin" ? "current-password" : "new-password"}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "signin" && (
              <div className="-mt-1 text-right">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError(null);
                  }}
                  className="text-xs font-semibold text-cream/80 underline underline-offset-2 hover:text-cream"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {mode === "signup" && (
              <label className="flex items-start gap-3 text-xs leading-relaxed text-cream/80">
                <input
                  type="checkbox"
                  required
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-brick"
                />
                <span>
                  I am 18 or older and agree to the{" "}
                  <Link
                    href="/terms"
                    target="_blank"
                    className="underline underline-offset-2"
                  >
                    Terms
                  </Link>{" "}
                  and{" "}
                  <Link
                    href="/privacy"
                    target="_blank"
                    className="underline underline-offset-2"
                  >
                    Privacy Policy
                  </Link>
                  , and consent to Verve storing my name and email to run my
                  account.
                </span>
              </label>
            )}

            {!error && (linkProblem === "link" || linkProblem === "oauth") && (
              <p
                role="alert"
                className="text-sm text-cream/90 bg-ink/20 rounded-lg px-3 py-2"
              >
                {linkProblem === "link"
                  ? "That link has expired or was already used. Tap Forgot password to get a fresh one."
                  : "Google sign-in didn't work. Try again."}
              </p>
            )}

            {error && (
              <div
                role="alert"
                className="rounded-lg bg-ink/20 px-3 py-2 text-sm text-cream/90"
              >
                <p>{error}</p>
                {error === ERR_INVALID && (
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setMode("signup");
                    }}
                    className="mt-2 font-semibold underline underline-offset-2"
                  >
                    Sign up instead
                  </button>
                )}
                {error === ERR_UNCONFIRMED && (
                  <button
                    type="button"
                    onClick={resendForUnconfirmed}
                    disabled={loading}
                    className="mt-2 font-semibold underline underline-offset-2 disabled:opacity-60"
                  >
                    Resend confirmation email
                  </button>
                )}
              </div>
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

        <div className="mt-6 flex justify-center" ref={googleButtonRef} />

        <p className="mt-8 text-center text-xs text-cream/60">
          By signing in, including with Google, you agree to our{" "}
          <Link href="/terms" className="underline underline-offset-2">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .{" "}
          <Link href="/" className="underline underline-offset-2">
            Back home
          </Link>
        </p>
      </div>
    </div>
  );
}

function MailSent({
  title,
  sentTo,
  body,
  cooldown,
  error,
  onResend,
  onBack,
}: {
  title: string;
  sentTo: string;
  body: string;
  cooldown: number;
  error: string | null;
  onResend: () => void;
  onBack: () => void;
}) {
  return (
    <div className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-center overflow-hidden bg-brick px-6 py-12 text-cream sm:px-8">
      <GrainOverlay />
      <div className="relative z-10 mx-auto w-full max-w-sm text-center">
        <div className="flex flex-col items-center">
          <LogoMark color="cream" className="h-14 w-14" />
          <div className="mt-6 flex h-14 w-14 items-center justify-center rounded-full bg-cream/15">
            <MailCheck className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-display text-2xl tracking-wide">{title}</h1>
          <p className="mt-3 text-sm text-cream/80">
            We&apos;ve sent an email to{" "}
            <span className="font-semibold text-cream">{sentTo}</span>. {body}
          </p>
          <p className="mt-2 text-xs text-cream/60">
            Can&apos;t see it? Check spam or promotions.
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-ink/20 px-3 py-2 text-sm text-cream/90"
          >
            {error}
          </p>
        )}

        <Button onClick={onBack} variant="cream" size="lg" className="mt-8 w-full">
          Back to Sign In
        </Button>
        <button
          type="button"
          onClick={onResend}
          disabled={cooldown > 0}
          className="mt-4 text-sm font-semibold text-cream/80 underline underline-offset-2 hover:text-cream disabled:no-underline disabled:opacity-60"
        >
          {cooldown > 0 ? `Resend email in ${cooldown}s` : "Resend email"}
        </button>

        <p className="mt-6 text-xs text-cream/60">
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
