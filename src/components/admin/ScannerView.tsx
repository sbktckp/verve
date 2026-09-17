"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flag, PlayCircle, XCircle } from "lucide-react";

type ScanResult =
  | { action: "started"; runnerName: string; bibNumber: string; runTitle: string }
  | {
      action: "finished";
      runnerName: string;
      bibNumber: string;
      runTitle: string;
      elapsedLabel: string;
      paceLabel: string;
    }
  | {
      action: "already-finished";
      runnerName: string;
      bibNumber: string;
      runTitle: string;
    }
  | { error: string };

export default function ScannerView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<import("html5-qrcode").Html5QrcodeScanner | null>(
    null
  );
  const busyRef = useRef(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    import("html5-qrcode").then(({ Html5QrcodeScanner }) => {
      if (cancelled || !containerRef.current) return;
      const scanner = new Html5QrcodeScanner(
        "qr-reader",
        { fps: 10, qrbox: 250 },
        false
      );
      scannerRef.current = scanner;

      scanner.render(async (decodedText) => {
        if (busyRef.current) return;
        busyRef.current = true;
        try {
          const res = await fetch("/api/admin/scan", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ registrationId: decodedText.trim() }),
          });
          const data = await res.json();
          setResult(res.ok ? data : { error: data.error ?? "Scan failed" });
        } catch {
          setResult({ error: "Network error — try again" });
        } finally {
          setTimeout(() => {
            busyRef.current = false;
          }, 1500);
        }
      }, undefined);
    });

    return () => {
      cancelled = true;
      scannerRef.current?.clear().catch(() => {});
    };
  }, []);

  return (
    <div className="mx-auto max-w-md px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink">
        Scan Ticket
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        First scan starts a runner&apos;s timer, second scan finishes it.
      </p>

      <div id="qr-reader" ref={containerRef} className="mt-6" />

      {result && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-4">
          {"error" in result ? (
            <div className="flex items-center gap-2 text-red-600">
              <XCircle className="h-5 w-5 shrink-0" />
              <p className="text-sm font-medium">{result.error}</p>
            </div>
          ) : (
            <div>
              <div
                className={`flex items-center gap-2 ${
                  result.action === "finished"
                    ? "text-emerald-600"
                    : result.action === "started"
                    ? "text-brick"
                    : "text-ink/50"
                }`}
              >
                {result.action === "finished" ? (
                  <Flag className="h-5 w-5 shrink-0" />
                ) : result.action === "started" ? (
                  <PlayCircle className="h-5 w-5 shrink-0" />
                ) : (
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                )}
                <p className="text-sm font-semibold">
                  {result.action === "started" && "Timer started"}
                  {result.action === "finished" && "Timer finished"}
                  {result.action === "already-finished" &&
                    "Already finished — no change"}
                </p>
              </div>
              <p className="mt-2 text-sm text-ink/70">
                {result.runnerName} · Bib {result.bibNumber} ·{" "}
                {result.runTitle}
              </p>
              {result.action === "finished" && (
                <p className="mt-1 text-sm font-medium text-ink">
                  {result.elapsedLabel} · {result.paceLabel}/km
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
