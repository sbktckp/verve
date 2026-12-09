"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Loader2, MessageCircle, UserPlus, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Run } from "@/lib/types";
import { confettiFrom } from "@/lib/confetti";
import { CHRISTMAS } from "@/lib/festive";

export type DuoPartner = { id: string; name: string; avatarUrl: string | null };

type State =
  | { kind: "idle" }
  | { kind: "checking" }
  | { kind: "ok"; partner: DuoPartner }
  | { kind: "not_found"; email: string }
  | { kind: "error"; message: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Avatar({ name, url }: { name: string; url: string | null }) {
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className="h-10 w-10 rounded-full object-cover" />
  ) : (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brick font-display text-sm text-cream">
      {name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  );
}

/**
 * Plus-one picker for duo tickets. The partner must already have a Verve
 * account: we check the email live and, if it's not on Verve yet, hand the
 * runner an invite link to send them.
 */
export function DuoPartnerPicker({
  run,
  myName,
  onChange,
  embedded = false,
}: {
  run: Run;
  myName: string;
  onChange: (partner: DuoPartner | null) => void;
  /** Drop the card and heading when nested inside PlusOnePicker. */
  embedded?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const [copied, setCopied] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  const inviteUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/auth?next=/runs/${run.id}`
      : `/auth?next=/runs/${run.id}`;
  const inviteText = `${myName} wants you as their plus-one for ${run.title} 🎄 Sign up on Verve so they can add you: ${inviteUrl}`;

  async function check() {
    const clean = email.trim().toLowerCase();
    if (!EMAIL_RE.test(clean)) {
      setState({ kind: "error", message: "That doesn't look like an email." });
      return;
    }
    setState({ kind: "checking" });
    onChange(null);
    try {
      const res = await fetch("/api/runs/partner-lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: run.id, email: clean }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        setState({ kind: "ok", partner: data.partner });
        onChange(data.partner);
        // let the pair slide together first, then pop
        setTimeout(() => confettiFrom(boxRef.current, { count: 70, spread: 240 }), 350);
      } else if (data.status === "not_found") {
        setState({ kind: "not_found", email: clean });
      } else {
        setState({ kind: "error", message: data.error ?? "Couldn't check that email." });
      }
    } catch {
      setState({ kind: "error", message: "Couldn't check that email, try again." });
    }
  }

  function reset() {
    setState({ kind: "idle" });
    onChange(null);
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  return (
    <div
      ref={boxRef}
      className={
        embedded
          ? ""
          : CHRISTMAS
            ? "relative mb-4 overflow-hidden rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_0_var(--color-pine)]"
            : "mb-4 rounded-2xl border border-ink/10 bg-white p-4"
      }
    >
      {CHRISTMAS && !embedded && <div aria-hidden className="candy-cane absolute inset-x-0 top-0 h-1.5" />}
      {!embedded && (
        <div className="flex items-center gap-2">
          <UserPlus className={CHRISTMAS ? "h-4 w-4 text-xmas" : "h-4 w-4 text-brick"} />
          <p className="text-sm font-bold text-ink">Your plus-one</p>
          <span className="ml-auto rounded-full bg-pine/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine">
            1 ticket = 2 runners
          </span>
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        {state.kind === "ok" ? (
          <motion.div
            key="ok"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-3 flex items-center gap-3 rounded-xl bg-pine/5 p-3 ring-1 ring-pine/20"
          >
            {/* the two of you slide together, tied with a bow */}
            <div className="flex shrink-0 items-center">
              <motion.div
                initial={{ x: -22, rotate: -12, opacity: 0 }}
                animate={{ x: 0, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.6 }}
                className="rounded-full ring-2 ring-white"
              >
                <Avatar name={myName} url={null} />
              </motion.div>
              <motion.span
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: [0, 1.5, 1], rotate: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="relative z-10 -mx-2 text-xl drop-shadow"
                aria-hidden
              >
                {CHRISTMAS ? "🎀" : "+"}
              </motion.span>
              <motion.div
                initial={{ x: 22, rotate: 12, opacity: 0 }}
                animate={{ x: 0, rotate: 0, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.5, duration: 0.6 }}
                className="rounded-full ring-2 ring-white"
              >
                <Avatar name={state.partner.name} url={state.partner.avatarUrl} />
              </motion.div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-ink">
                You + {state.partner.name.split(" ")[0]}
              </p>
              <p className="flex items-center gap-1 text-xs font-semibold text-pine">
                <Check className="h-3.5 w-3.5" /> {CHRISTMAS ? "Paired up for the sleigh ride" : "On Verve, ready to pair"}
              </p>
            </div>
            <button
              type="button"
              onClick={reset}
              aria-label="Change plus-one"
              className="rounded-full p-2 text-ink/50 hover:bg-ink/5 hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onSubmit={(e) => {
              e.preventDefault();
              check();
            }}
            className="mt-3 flex gap-2"
          >
            <input
              type="email"
              inputMode="email"
              autoComplete="off"
              placeholder="their@email.com"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (state.kind !== "idle" && state.kind !== "checking") setState({ kind: "idle" });
              }}
              className="min-w-0 flex-1 rounded-full border border-ink/15 bg-cream/40 px-4 py-2.5 text-sm text-ink outline-none transition focus:border-brick"
            />
            <button
              type="submit"
              disabled={state.kind === "checking" || !email.trim()}
              className="btn-fx flex shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-cream disabled:opacity-40"
            >
              {state.kind === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add"}
            </button>
          </motion.form>
        )}
      </AnimatePresence>

      {state.kind === "idle" && (
        <p className="mt-2 text-xs text-ink/50">
          They need a Verve account. Each of you gets your own ticket.
        </p>
      )}
      {state.kind === "error" && (
        <p role="alert" className="mt-2 text-xs font-semibold text-brick">
          {state.message}
        </p>
      )}
      {state.kind === "not_found" && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-xl bg-gold/15 p-3"
        >
          <p className="text-sm font-semibold text-ink">
            {state.email} isn&apos;t on Verve yet.
          </p>
          <p className="mt-0.5 text-xs text-ink/65">
            Send them this link. Once they sign up, tap &quot;Check again&quot;.
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={copyInvite}
              className="btn-fx flex items-center gap-1.5 rounded-full border border-ink/15 bg-white px-3 py-1.5 text-xs font-semibold text-ink"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy invite"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(inviteText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-fx flex items-center gap-1.5 rounded-full bg-[#25d366] px-3 py-1.5 text-xs font-semibold text-white"
            >
              <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
            </a>
            <button
              type="button"
              onClick={check}
              className="btn-fx rounded-full bg-ink px-3 py-1.5 text-xs font-semibold text-cream"
            >
              Check again
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

/**
 * Duo-run plus-one choice: bring someone you name, or sign up alone and let
 * Verve assign a plus-one later. Both cost the same duo ticket.
 */
export function PlusOnePicker({
  run,
  myName,
  solo,
  onSoloChange,
  onChange,
}: {
  run: Run;
  myName: string;
  solo: boolean;
  onSoloChange: (solo: boolean) => void;
  onChange: (partner: DuoPartner | null) => void;
}) {
  const tab = (active: boolean) =>
    `flex-1 rounded-full px-3 py-2 text-xs font-bold transition sm:text-sm ${
      active ? "bg-ink text-cream shadow-sm" : "text-ink/60 hover:text-ink"
    }`;

  return (
    <div
      className={
        CHRISTMAS
          ? "relative mb-4 overflow-hidden rounded-2xl border-2 border-ink bg-white p-4 shadow-[4px_4px_0_0_var(--color-pine)]"
          : "mb-4 rounded-2xl border border-ink/10 bg-white p-4"
      }
    >
      {CHRISTMAS && <div aria-hidden className="candy-cane absolute inset-x-0 top-0 h-1.5" />}
      <div className="flex items-center gap-2">
        <UserPlus className={CHRISTMAS ? "h-4 w-4 text-xmas" : "h-4 w-4 text-brick"} />
        <p className="text-sm font-bold text-ink">Your plus-one</p>
        <span className="ml-auto rounded-full bg-pine/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-pine">
          {solo ? `1 ticket · ₹${run.feeInr}` : "1 ticket = 2 runners"}
        </span>
      </div>

      <div
        role="group"
        aria-label="How do you want to add your plus-one?"
        className="mt-3 flex gap-1 rounded-full bg-ink/5 p-1"
      >
        <button
          type="button"
          aria-pressed={!solo}
          onClick={() => onSoloChange(false)}
          className={tab(!solo)}
        >
          I have a plus-one
        </button>
        <button
          type="button"
          aria-pressed={solo}
          onClick={() => onSoloChange(true)}
          className={tab(solo)}
        >
          I&apos;m running solo
        </button>
      </div>

      <div className="mt-4">
        {solo ? (
          <div className="rounded-xl bg-pine/5 p-3.5 ring-1 ring-pine/15">
            <p className="text-sm font-bold text-ink">Running on your own? You&apos;re in</p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink/70">
              <li>One ticket for you at ₹{run.feeInr}. That&apos;s the whole price, there&apos;s nothing extra to pay.</li>
              <li>Your ticket and bib arrive straight away.</li>
              <li>We keep a place for a running partner and match you before the run. We&apos;ll email you when it&apos;s done, and they pay nothing.</li>
              <li>Rather run on your own? That works too, just say so in a reply to your confirmation email.</li>
            </ul>
          </div>
        ) : (
          <DuoPartnerPicker run={run} myName={myName} onChange={onChange} embedded />
        )}
      </div>
    </div>
  );
}

/** "Paired with …" line above a duo ticket, for both halves of the duo. */
export function DuoPartnerNote({ registrationId }: { registrationId: string }) {
  const [partner, setPartner] = useState<{ name: string; avatarUrl: string | null } | null>(
    null
  );
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let cancelled = false;
    (async () => {
      const { data: reg, error } = await supabase
        .from("registrations")
        .select("partner_user_id, seeking_partner")
        .eq("id", registrationId)
        .maybeSingle<{ partner_user_id: string | null; seeking_partner: boolean | null }>();
      if (error) return;
      if (reg?.seeking_partner && !cancelled) setWaiting(true);
      if (!reg?.partner_user_id) return;
      const { data: prof } = await supabase
        .from("profiles")
        .select("name, avatar_url")
        .eq("id", reg.partner_user_id)
        .maybeSingle<{ name: string; avatar_url: string | null }>();
      if (!cancelled && prof) setPartner({ name: prof.name, avatarUrl: prof.avatar_url });
    })();
    return () => {
      cancelled = true;
    };
  }, [registrationId]);

  if (waiting && !partner) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-pine/40 bg-pine/5 p-3"
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pine/10 text-pine">
          <UserPlus className="h-5 w-5" />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-pine">
            Solo ticket
          </p>
          <p className="text-sm font-semibold text-ink">
            You&apos;re registered solo. We&apos;ll email you once we match you with a running partner.
          </p>
        </div>
      </motion.div>
    );
  }
  if (!partner) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className="mb-3 flex items-center gap-3 rounded-2xl bg-pine p-3 text-cream"
    >
      <Avatar name={partner.name} url={partner.avatarUrl} />
      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-gold">
          Your duo partner
        </p>
        <p className="text-sm font-bold">Paired one-to-one with {partner.name} 🎄</p>
      </div>
    </motion.div>
  );
}
