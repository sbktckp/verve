"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CreditCard, ShieldCheck, X } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import Button from "@/components/ui/Button";
import { useAuth } from "@/lib/store";
import type { Run } from "@/lib/types";
import type { DuoPartner } from "@/components/runs/DuoPartner";
import GiftBox from "@/components/festive/GiftBox";
import { confetti } from "@/lib/confetti";
import { CHRISTMAS } from "@/lib/festive";
import { isDonationRun, MAX_EXTRA_INR } from "@/lib/donations";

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
};

type Step = "review" | "confirm-price" | "processing" | "success" | "error";

// What /api/payments/create-order returns once a seat is reserved.
type Order = {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  userName?: string;
  userEmail?: string;
};

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

export default function CheckoutModal({
  run,
  partner = null,
  solo = false,
  onClose,
  onSuccess,
}: {
  run: Run;
  partner?: DuoPartner | null;
  /** Duo-run ticket bought alone; Verve assigns the plus-one later. */
  solo?: boolean;
  onClose: () => void;
  onSuccess: (registration: Registration) => void;
}) {
  const { user } = useAuth();
  const [step, setStep] = useState<Step>("review");
  const [error, setError] = useState<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);
  const [lockedOrder, setLockedOrder] = useState<Order | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [extraInput, setExtraInput] = useState("");
  const donation = isDonationRun(run.id);
  const extra = donation ? Math.min(Number(extraInput) || 0, MAX_EXTRA_INR) : 0;
  const total = run.feeInr + extra;

  // Payment landed: pop the present and throw confetti.
  useEffect(() => {
    if (step !== "success") return;
    const r = cardRef.current?.getBoundingClientRect();
    const x = r ? r.left + r.width / 2 : undefined;
    const y = r ? r.top + r.height / 2 : undefined;
    const id = setTimeout(() => confetti({ x, y, count: 110, spread: 340 }), 250);
    return () => clearTimeout(id);
  }, [step]);

  // Closed the payment sheet (or backed out of a new price) without paying:
  // give the seats back now rather than after the 10-minute hold, so a duo
  // partner isn't stuck. The server keeps the hold if Razorpay still has a
  // payment in progress on this order.
  function releaseHold(orderId: string) {
    fetch("/api/payments/release-hold", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ runId: run.id, orderId }),
      keepalive: true,
    }).catch(() => {
      /* best effort: the hold still expires on its own */
    });
  }

  async function pay() {
    setError(null);
    setStep("processing");
    try {
      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId: run.id, partnerId: partner?.id, solo: solo || undefined, extra: extra || undefined }),
      });
      const order = await orderRes.json();
      if (!orderRes.ok) throw new Error(order.error ?? "Could not start checkout");

      // The price is locked when the seat is claimed, so it can differ from the
      // one on screen (someone took the last cheaper seat a moment ago). Never
      // open the payment sheet at a surprise amount: say so first.
      if (Math.round(order.amount / 100) !== total) {
        setLockedOrder(order);
        setStep("confirm-price");
        return;
      }
      openRazorpay(order);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start checkout");
      setStep("error");
    }
  }

  function openRazorpay(order: Order) {
    setError(null);
    setStep("processing");
    try {
      if (!scriptReady || !window.Razorpay) {
        throw new Error("Payment gateway is still loading, try again");
      }

      const razorpay = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Verve Run Club",
        description: run.title,
        prefill: { name: order.userName, email: order.userEmail },
        theme: { color: CHRISTMAS ? "#c8102e" : "#b23226" },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ runId: run.id, ...response }),
            });
            const verified = await verifyRes.json();
            if (!verifyRes.ok) {
              throw new Error(verified.error ?? "Payment verification failed");
            }
            const row = verified.registration as {
              id: string;
              run_id: string;
              bib_number: string;
              paid: boolean;
              created_at: string;
              checked_in_at: string | null;
              started_at: string | null;
              finished_at: string | null;
              chosen_distance_km?: number | null;
            };
            setStep("success");
            setTimeout(
              () =>
                onSuccess({
                  id: row.id,
                  runId: row.run_id,
                  bibNumber: row.bib_number,
                  paid: row.paid,
                  createdAt: row.created_at,
                  checkedInAt: row.checked_in_at,
                  startedAt: row.started_at,
                  finishedAt: row.finished_at,
                  chosenDistanceKm: row.chosen_distance_km ?? null,
                }),
              CHRISTMAS ? 1500 : 900
            );
          } catch (e) {
            setError(e instanceof Error ? e.message : "Payment verification failed");
            setStep("error");
          }
        },
        modal: {
          ondismiss: () => {
            releaseHold(order.orderId);
            setStep("review");
          },
        },
      });
      razorpay.open();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start checkout");
      setStep("error");
    }
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onReady={() => setScriptReady(true)}
        onLoad={() => setScriptReady(true)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Checkout"
        onKeyDown={(e) => {
          if (e.key === "Escape" && step === "review") onClose();
        }}
        className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center"
      >
        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 40, opacity: 0 }}
          transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
          ref={cardRef}
          className="relative w-full max-w-sm overflow-hidden rounded-t-3xl bg-cream p-6 sm:rounded-3xl"
        >
          {CHRISTMAS && <div aria-hidden className="candy-cane absolute inset-x-0 top-0 h-2" />}
          <AnimatePresence mode="wait">
            {step === "review" && (
              <motion.div
                key="review"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0f172a] text-white">
                      <CreditCard className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-ink">Razorpay Checkout</p>
                      <p className="text-xs text-ink/50">{user?.email}</p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-ink/50 hover:bg-ink/5"
                    aria-label="Close"
                    autoFocus
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-6 flex items-center justify-between rounded-xl bg-ink/5 p-4">
                  <div>
                    <p className="text-sm font-medium text-ink">{run.title}</p>
                    <p className="text-xs text-ink/50">
                      {partner
                        ? `Duo ticket: you + ${partner.name.split(" ")[0]}`
                        : solo
                        ? "1 ticket, running solo"
                        : "Registration fee"}
                    </p>
                  </div>
                  <p className={CHRISTMAS ? "font-display text-2xl text-xmas" : "font-display text-2xl text-brick"}>
                    ₹{total}
                  </p>
                </div>
                {donation && (
                  <div className="mt-3 rounded-xl bg-pine/10 p-3">
                    <label htmlFor="extra" className="text-xs font-semibold text-pine">
                      Add more for the athletes (optional)
                    </label>
                    <div className="mt-2 flex gap-2">
                      {["50", "100", "500"].map((v) => (
                        <button
                          key={v}
                          type="button"
                          aria-pressed={extraInput === v}
                          onClick={() => setExtraInput(extraInput === v ? "" : v)}
                          className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                            extraInput === v ? "bg-pine text-cream" : "bg-white text-ink"
                          }`}
                        >
                          +₹{v}
                        </button>
                      ))}
                      <input
                        id="extra"
                        inputMode="numeric"
                        placeholder="Other ₹"
                        value={extraInput}
                        onChange={(e) => setExtraInput(e.target.value.replace(/\D/g, "").slice(0, 5))}
                        className="w-full min-w-0 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-base text-ink sm:text-xs"
                      />
                    </div>
                    {Number(extraInput) > MAX_EXTRA_INR && (
                      <p className="mt-2 text-xs text-ink/60">Up to ₹{MAX_EXTRA_INR} extra per ticket.</p>
                    )}
                  </div>
                )}
                {CHRISTMAS && (
                  <p className="mt-3 flex items-center gap-2 rounded-xl bg-pine/10 px-3 py-2 text-xs font-semibold text-pine">
                    <span aria-hidden>🎁</span>
                    Your ticket arrives gift-wrapped right after you pay.
                  </p>
                )}

                {run.priceHike && (
                  <p className="mt-3 text-xs text-ink/50">
                    Your price is locked for 10 minutes once you tap Pay.
                  </p>
                )}

                <Button
                  onClick={pay}
                  variant="brick"
                  size="lg"
                  className="mt-6 w-full"
                  disabled={!scriptReady}
                >
                  {scriptReady ? `Pay ₹${total}` : "Loading…"}
                </Button>
                <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink/45">
                  <ShieldCheck className="h-3.5 w-3.5" /> Secured, verified server-side
                </p>
              </motion.div>
            )}

            {step === "confirm-price" && lockedOrder && (
              <motion.div
                key="confirm-price"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600">
                  <AlertCircle className="h-6 w-6" />
                </div>
                <p className="mt-4 text-lg font-semibold text-ink">
                  Your price is ₹{Math.round(lockedOrder.amount / 100)}
                </p>
                <p className="mt-2 text-sm text-ink/60">
                  {Math.round(lockedOrder.amount / 100) > total
                    ? `The ₹${run.feeInr} seats were just claimed by other runners. `
                    : "The price changed while you were checking out. "}
                  Your spot is held for 10 minutes at ₹
                  {Math.round(lockedOrder.amount / 100)}.
                </p>
                <Button
                  onClick={() => openRazorpay(lockedOrder)}
                  variant="brick"
                  size="lg"
                  className="mt-6 w-full"
                >
                  Continue, pay ₹{Math.round(lockedOrder.amount / 100)}
                </Button>
                <Button
                  onClick={() => {
                    releaseHold(lockedOrder.orderId);
                    onClose();
                  }}
                  variant="ghost-ink"
                  size="lg"
                  className="mt-2 w-full"
                >
                  Not now
                </Button>
              </motion.div>
            )}

            {step === "processing" && (
              <motion.div
                key="processing"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center py-10 text-center"
              >
                {CHRISTMAS ? (
                  <motion.div
                    animate={{ rotate: [-8, 8, -8], y: [0, -6, 0] }}
                    transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <GiftBox className="h-16 w-16" />
                  </motion.div>
                ) : (
                  <Spinner className="h-10 w-10" />
                )}
                <p className="mt-4 text-sm font-medium text-ink">
                  {CHRISTMAS ? "The elves are wrapping your spot…" : "Processing payment…"}
                </p>
                <p className="mt-1 text-xs text-ink/50">Don&apos;t close this window</p>
              </motion.div>
            )}

            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center py-10 text-center"
              >
                {CHRISTMAS ? (
                  <GiftPop />
                ) : (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"
                  >
                    <ShieldCheck className="h-8 w-8" />
                  </motion.div>
                )}
                <p className="mt-4 text-sm font-semibold text-ink">
                  {CHRISTMAS ? "Paid! Merry run-mas 🎄" : "Payment successful, let's gooo"}
                </p>
                <p className="mt-1 text-xs text-ink/50">Generating your ticket…</p>
              </motion.div>
            )}

            {step === "error" && (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center py-10 text-center"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-500/15 text-red-600">
                  <AlertCircle className="h-8 w-8" />
                </div>
                <p className="mt-4 text-sm font-semibold text-ink">
                  {error ?? "Payment failed"}
                </p>
                <Button
                  onClick={() => setStep("review")}
                  variant="brick"
                  size="lg"
                  className="mt-6 w-full"
                >
                  Try again
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}

// The present bounces in closed, then its lid pops off.
function GiftPop() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setOpen(true), 250);
    return () => clearTimeout(id);
  }, []);
  return (
    <motion.div
      initial={{ scale: 0, rotate: -20 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: "spring", bounce: 0.55 }}
    >
      <GiftBox open={open} className="h-20 w-20" />
    </motion.div>
  );
}
