"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Flag, PlayCircle, XCircle, Camera, ImagePlus } from "lucide-react";

type ScanResult =
  | { action: "checked-in"; runnerName: string; bibNumber: string; runTitle: string }
  | {
      action: "already-checked-in";
      runnerName: string;
      bibNumber: string;
      runTitle: string;
    }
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

type CameraState = "idle" | "starting" | "running" | "error";

const RESCAN_COOLDOWN_MS = 2000;

function beep() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.2);
    osc.onended = () => ctx.close();
  } catch {
    // audio isn't critical to the scan flow — ignore if unsupported/blocked
  }
}

export default function ScannerView() {
  const readerId = "qr-reader";
  const html5QrCodeRef = useRef<import("html5-qrcode").Html5Qrcode | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const busyRef = useRef(false);
  const mountedRef = useRef(true);

  const [result, setResult] = useState<ScanResult | null>(null);
  const [cameraState, setCameraState] = useState<CameraState>("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [justScanned, setJustScanned] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      const scanner = html5QrCodeRef.current;
      if (scanner) {
        scanner
          .stop()
          .catch(() => {})
          .finally(() => {
            scanner.clear();
          });
      }
    };
  }, []);

  async function handleDecoded(decodedText: string) {
    if (busyRef.current) return;
    busyRef.current = true;

    // Freeze the feed and give unmistakable feedback the instant a code is
    // read, so the admin never lingers over a ticket long enough for it to
    // get decoded a second time (which would start-then-instantly-finish
    // a runner's timer).
    const scanner = html5QrCodeRef.current;
    if (scanner) {
      try {
        const { Html5QrcodeScannerState } = await import("html5-qrcode");
        if (scanner.getState() === Html5QrcodeScannerState.SCANNING) {
          scanner.pause(true);
        }
      } catch {
        // ignore — some browsers throw if paused mid-frame, not worth blocking on
      }
    }
    beep();
    setJustScanned(true);

    try {
      const res = await fetch("/api/admin/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ registrationId: decodedText.trim() }),
      });
      const data = await res.json();
      if (mountedRef.current) {
        setResult(res.ok ? data : { error: data.error ?? "Scan failed" });
      }
    } catch {
      if (mountedRef.current) {
        setResult({ error: "Network error, try again" });
      }
    } finally {
      setTimeout(() => {
        busyRef.current = false;
        if (!mountedRef.current) return;
        setJustScanned(false);
        try {
          html5QrCodeRef.current?.resume();
        } catch {
          // ignore — camera may have been stopped/unmounted in the meantime
        }
      }, RESCAN_COOLDOWN_MS);
    }
  }

  async function startCamera() {
    setCameraError(null);

    if (!window.isSecureContext) {
      setCameraState("error");
      setCameraError(
        "Camera access requires a secure (https) connection. Open this page over HTTPS."
      );
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraState("error");
      setCameraError("This browser doesn't support camera access. Try Chrome or Safari.");
      return;
    }

    setCameraState("starting");
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      if (!html5QrCodeRef.current) {
        html5QrCodeRef.current = new Html5Qrcode(readerId, { verbose: false });
      }
      const scanner = html5QrCodeRef.current;

      await scanner.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
        (decodedText) => {
          void handleDecoded(decodedText);
        },
        () => {
          // per-frame decode miss — expected while aiming the camera, ignore
        }
      );
      if (mountedRef.current) setCameraState("running");
    } catch (err) {
      if (!mountedRef.current) return;
      setCameraState("error");
      const message = err instanceof Error ? err.message : String(err);
      if (/NotAllowedError|Permission/i.test(message)) {
        setCameraError(
          "Camera permission was denied. Allow camera access for this site in your browser settings, then try again."
        );
      } else if (/NotFoundError|no camera/i.test(message)) {
        setCameraError("No camera was found on this device.");
      } else if (/NotReadableError/i.test(message)) {
        setCameraError("The camera is already in use by another app.");
      } else {
        setCameraError(`Couldn't start the camera: ${message}`);
      }
    }
  }

  async function handleFileScan(file: File) {
    setResult(null);
    try {
      const { Html5Qrcode } = await import("html5-qrcode");
      const scanner = html5QrCodeRef.current ?? new Html5Qrcode(readerId, { verbose: false });
      html5QrCodeRef.current = scanner;
      const decodedText = await scanner.scanFile(file, false);
      void handleDecoded(decodedText);
    } catch {
      setResult({ error: "Couldn't read a QR code from that image" });
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink">
        Scan Ticket, let&apos;s gooo
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        First scan checks a runner in (ready), the run start sets off
        everyone&apos;s timer, and the next scan after that finishes it.
      </p>

      <div className="relative mt-6 min-h-[320px] overflow-hidden rounded-2xl border border-ink/10 bg-white">
        {/* Always kept in the layout (never display:none) so it has a real
            width/height when html5-qrcode measures the container to size
            the video feed — hiding it would start the camera into a 0x0 box. */}
        <div id={readerId} className="min-h-[320px]" />

        {justScanned && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-emerald-500/90 text-cream">
            <CheckCircle2 className="h-14 w-14" />
            <p className="text-lg font-bold">Scanned, let&apos;s gooo!</p>
          </div>
        )}

        {cameraState !== "running" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white px-6 py-10 text-center">
            <Camera className="h-8 w-8 text-ink/30" />
            {cameraState === "error" && cameraError && (
              <p className="text-sm font-medium text-red-600">{cameraError}</p>
            )}
            <button
              type="button"
              onClick={startCamera}
              disabled={cameraState === "starting"}
              className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-cream disabled:opacity-60"
            >
              {cameraState === "starting" ? "Starting camera…" : "Open camera"}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 text-sm font-medium text-ink/60 underline"
            >
              <ImagePlus className="h-4 w-4" /> Scan an image file instead
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleFileScan(file);
                e.target.value = "";
              }}
            />
          </div>
        )}
      </div>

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
                    : result.action === "checked-in"
                    ? "text-amber-700"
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
                  {result.action === "checked-in" && "Checked in, ready"}
                  {result.action === "already-checked-in" &&
                    "Already checked in, waiting for start"}
                  {result.action === "started" && "Timer started"}
                  {result.action === "finished" && "Timer finished"}
                  {result.action === "already-finished" &&
                    "Already finished, no change"}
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
