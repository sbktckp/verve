"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CreditCard, ShieldCheck, X } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import Button from "@/components/ui/Button";
import type { Run } from "@/lib/types";

type Step = "review" | "processing" | "success";

export default function CheckoutModal({
  run,
  onClose,
  onSuccess,
}: {
  run: Run;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [step, setStep] = useState<Step>("review");

  function pay() {
    setStep("processing");
    // Demo only — a real integration creates a Razorpay order server-side,
    // opens Checkout, then verifies the payment signature on the server
    // before confirming the registration.
    setTimeout(() => {
      setStep("success");
      setTimeout(onSuccess, 900);
    }, 1400);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-ink/60 backdrop-blur-sm sm:items-center">
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", duration: 0.4, bounce: 0.1 }}
        className="w-full max-w-sm rounded-t-3xl bg-cream p-6 sm:rounded-3xl"
      >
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
                    <p className="text-xs text-ink/50">Test mode</p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-ink/50 hover:bg-ink/5"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 flex items-center justify-between rounded-xl bg-ink/5 p-4">
                <div>
                  <p className="text-sm font-medium text-ink">{run.title}</p>
                  <p className="text-xs text-ink/50">Registration fee</p>
                </div>
                <p className="font-display text-2xl text-brick">₹{run.feeInr}</p>
              </div>

              <Button onClick={pay} variant="brick" size="lg" className="mt-6 w-full">
                Pay ₹{run.feeInr}
              </Button>
              <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-ink/45">
                <ShieldCheck className="h-3.5 w-3.5" /> Secured, verified server-side
              </p>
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
              <Spinner className="h-10 w-10" />
              <p className="mt-4 text-sm font-medium text-ink">
                Processing payment…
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
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600"
              >
                <ShieldCheck className="h-8 w-8" />
              </motion.div>
              <p className="mt-4 text-sm font-semibold text-ink">
                Payment successful
              </p>
              <p className="mt-1 text-xs text-ink/50">Generating your ticket…</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
