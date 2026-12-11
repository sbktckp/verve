"use client";

import { isPoster, isTitledPoster } from "@/lib/posters";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Calendar,
  Flag,
  MapPin,
  Navigation,
  Ticket as TicketIcon,
  Users,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { runDateLabel } from "@/lib/format";
import Button from "@/components/ui/Button";
import Ticket from "@/components/runs/Ticket";
import CheckoutModal from "@/components/runs/CheckoutModal";
import RegistrationCountdown from "@/components/runs/RegistrationCountdown";
import SaleBanner from "@/components/runs/SaleBanner";
import ReopenedBanner from "@/components/runs/ReopenedBanner";
import MoviePerk from "@/components/runs/MoviePerk";
import RunRatingStats from "@/components/runs/RunRatingStats";
import RatingPrompt from "@/components/runs/RatingPrompt";
import CollabPoster, { hasCollabPoster } from "@/components/runs/CollabPoster";
import TurfSocialPlan from "@/components/runs/TurfSocialPlan";
import RegistrationOpensCountdown, {
  useRegistrationNotYetOpen,
} from "@/components/runs/RegistrationOpensCountdown";
import {
  useAuth,
  useRegistrations,
  type RegistrationDetails,
} from "@/lib/store";
import RunLeaderboard from "@/components/runs/RunLeaderboard";
import RegistrationDetailsForm, {
  EMPTY_DETAILS,
  validateDetails,
} from "@/components/runs/RegistrationDetailsForm";
import type { Run, RunResult } from "@/lib/types";
import { isChristmasRun } from "@/lib/christmasRun";
import XmasRunArt from "@/components/festive/XmasRunArt";
import ChristmasRunPanel from "@/components/festive/ChristmasRunPanel";
import RegistrationSteps from "@/components/festive/RegistrationSteps";
import UnwrapReveal from "@/components/festive/UnwrapReveal";
import AddToCalendar from "@/components/runs/AddToCalendar";
import { CHRISTMAS } from "@/lib/festive";
import { ticketsLeft, ticketsTotal } from "@/lib/spots";
import {
  DuoPartnerNote,
  PlusOnePicker,
  type DuoPartner,
} from "@/components/runs/DuoPartner";

const imageGradients: Record<string, string> = {
  sunrise: "from-orange-400/70 via-brick to-brick-dark",
  night: "from-indigo-900 via-brick-dark to-ink",
  trail: "from-emerald-700/70 via-brick-dark to-ink",
  park: "from-lime-600/60 via-brick to-brick-dark",
  lake: "from-sky-700/60 via-brick-dark to-ink",
  quad: "from-amber-500/60 via-brick to-brick-dark",
};

// iPhones/iPads open links better in Apple Maps (installed by default,
// deep-links straight into turn-by-turn); everyone else gets Google Maps.
function isApplePlatform() {
  if (typeof navigator === "undefined") return false;
  return /iPad|iPhone|iPod|Macintosh/.test(navigator.userAgent);
}

// One stop on the route (start or turf session), with its own "Directions"
// link: Google Maps opens the native app on phones and the web on desktop.
function LocationRow({
  icon: Icon,
  kicker,
  name,
  lat,
  lng,
}: {
  icon: typeof MapPin;
  kicker: string;
  name: string;
  lat: number;
  lng: number;
}) {
  return (
    <div className="flex items-center gap-3 bg-cream/40 px-4 py-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brick/10 text-brick">
        <Icon className="h-4 w-4" />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-bold uppercase tracking-widest text-ink/45">
          {kicker}
        </p>
        <p className="truncate text-sm font-semibold text-ink">{name}</p>
      </div>
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        onClick={(e) => {
          if (!isApplePlatform()) return;
          e.preventDefault();
          window.open(
            `https://maps.apple.com/?ll=${lat},${lng}&q=${encodeURIComponent(name)}`,
            "_blank",
            "noopener,noreferrer"
          );
        }}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brick hover:text-brick"
      >
        <Navigation className="h-3.5 w-3.5" />
        Directions
      </a>
    </div>
  );
}

export default function RunDetail({
  run,
  results,
}: {
  run: Run;
  results: RunResult[];
}) {
  const router = useRouter();
  const { user, ready } = useAuth();
  const { isRegistered, register, addRegistration, registrations } =
    useRegistrations();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [justRegistered, setJustRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [details, setDetails] = useState<RegistrationDetails>(EMPTY_DETAILS);
  const [formError, setFormError] = useState<string | null>(null);
  const [partner, setPartner] = useState<DuoPartner | null>(null);
  // Duo runs: sign up alone and let Verve assign the plus-one later.
  const [soloMode, setSoloMode] = useState(false);

  // Runs that need runner details can't be submitted until every field is valid.
  const detailsInvalid =
    run.requiresDetails &&
    !!user &&
    validateDetails({
      fullName: (details.fullName || user.name).trim(),
      rollNo: details.rollNo.trim(),
      phone: details.phone.replace(/[\s-]/g, ""),
      hostelName: details.hostelName.trim(),
      hostelEmail: details.hostelEmail.trim(),
      mentalHealthRating: details.mentalHealthRating,
    }) !== null;

  // The collab run shows its full poster below the hero, so the hero stays plain.
  const heroPoster = isPoster(run.image) && !hasCollabPoster(run);
  const xmas = isChristmasRun(run);
  const titled = isTitledPoster(run.image);

  const spotsLeft = run.spotsTotal - run.spotsTaken;
  // A duo needs two seats, so one seat left is as good as full.
  const isFull = spotsLeft <= 0 || (run.pairOnly && spotsLeft < 2);
  const closed = run.registrationClosed;
  const notYetOpen = useRegistrationNotYetOpen(run.registrationOpensAt);
  const registered = isRegistered(run.id);
  const myTicket = registrations.find((r) => r.runId === run.id);
  const runUrl = `https://ververun.club/runs/${run.id}`;
  const place = run.startLabel ?? run.location;
  const runEvent = run.startsAt
    ? {
        title: `🏃 ${run.title} · Verve`,
        start: new Date(run.startsAt),
        durationMin: 120,
        location: place,
        description: "Bring your ticket QR from the Verve site for check-in.",
        url: runUrl,
        alarmMin: 90,
      }
    : null;
  const opensEvent = run.registrationOpensAt
    ? {
        title: `🎟️ Registrations open: ${run.title}`,
        start: new Date(run.registrationOpensAt),
        durationMin: 15,
        description: "Seats go fast. Be on the page the minute it opens.",
        url: runUrl,
        alarmMin: 10,
      }
    : null;
  const canSignUp = !closed && !isFull && !notYetOpen;
  const steps = [
    { key: "signin", label: "Sign in", done: !!user },
    ...(run.requiresDetails
      ? [{ key: "details", label: "Details", done: !!user && !detailsInvalid }]
      : []),
    ...(run.pairOnly ? [{ key: "duo", label: "Plus-one", done: !!partner || soloMode }] : []),
    { key: "agree", label: "Agree", done: !!user && agreed },
    { key: "pay", label: run.feeInr === 0 ? "Lock in" : "Pay", done: false },
  ];

  async function startRegister() {
    if (!ready || notYetOpen) return;
    if (!user) {
      router.push(`/auth?next=/runs/${run.id}`);
      return;
    }
    if (!agreed) return;
    if (run.feeInr === 0) {
      let clean: RegistrationDetails | undefined;
      if (run.requiresDetails) {
        clean = {
          fullName: (details.fullName || user.name).trim(),
          rollNo: details.rollNo.trim(),
          phone: details.phone.replace(/[\s-]/g, ""),
          hostelName: details.hostelName.trim(),
          hostelEmail: details.hostelEmail.trim(),
          mentalHealthRating: details.mentalHealthRating,
        };
        const problem = validateDetails(clean);
        if (problem) {
          setFormError(problem);
          return;
        }
      }
      setFormError(null);
      setRegistering(true);
      try {
        await register(run.id, clean);
        setJustRegistered(true);
      } catch (e) {
        setFormError(
          e instanceof Error && e.message
            ? e.message
            : "Couldn't register, please try again."
        );
      } finally {
        setRegistering(false);
      }
    } else {
      setCheckoutOpen(true);
    }
  }

  function handlePaid(registration: {
    id: string;
    runId: string;
    bibNumber: string;
    paid: boolean;
    createdAt: string;
    checkedInAt: string | null;
    startedAt: string | null;
    finishedAt: string | null;
    chosenDistanceKm: number | null;
  }) {
    addRegistration(registration);
    setCheckoutOpen(false);
    setJustRegistered(true);
  }

  return (
    <div className="pb-16">
      {/* Fixed to the viewport, not the banner: an absolute button inside
          the scrolling hero gets covered by the sticky top nav (z-40) the
          moment the page scrolls past a few pixels. */}
      <Link
        href="/runs"
        aria-label="Back to runs"
        className="fixed left-4 top-20 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-ink/30 text-cream backdrop-blur-sm sm:left-6"
      >
        <ArrowLeft className="h-5 w-5" />
      </Link>

      {titled ? (
        // The art carries the title, so show all of it, edge to edge on phones.
        <div className="mx-auto max-w-3xl sm:px-8 sm:pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={run.image}
            alt={`${run.title} poster`}
            width={1200}
            height={630}
            className="aspect-[1200/630] w-full object-cover sm:rounded-3xl sm:shadow-xl"
          />
          <div className="px-6 pt-5 sm:px-0">
            <h1 className="font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
              {run.title}
            </h1>
            <p className="mt-2 text-sm font-semibold text-brick">
              {[runDateLabel(run), run.distanceKm > 0 ? `${run.distanceKm} km` : null, run.pace]
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
        </div>
      ) : (
      <div
        className={`relative flex min-h-40 items-center overflow-hidden py-6 sm:min-h-52 ${
          heroPoster || xmas
            ? ""
            : hasCollabPoster(run)
              ? "bg-gradient-to-br from-teal-600 via-teal-800 to-ink"
              : `bg-gradient-to-br ${imageGradients[run.image] ?? imageGradients.sunrise}`
        }`}
      >
        {xmas && !heroPoster && <XmasRunArt dense />}
        {heroPoster && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={run.image}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            {/* Flat dark scrim, not a gradient: at this banner's aspect
                ratio the crop barely moves across breakpoints, so the
                poster's own baked-in wordmark is always somewhere in
                frame. A uniform wash mutes it everywhere rather than just
                one edge, so our real title reads cleanly no matter where
                it lands, while the poster art stays visible underneath. */}
            <div className="absolute inset-0 bg-ink/75" />
          </>
        )}
        <div className="relative mx-auto w-full max-w-3xl pl-16 pr-6 text-cream sm:px-8">
          {xmas && (
            <span className="mr-2 rounded-full bg-gold px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
              🎄 Festive special
            </span>
          )}
          <span className="rounded-full bg-cream/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink empty:hidden">
            {[run.distanceKm > 0 ? `${run.distanceKm} km` : null, run.pace.toLowerCase() === "tba" ? null : run.pace]
              .filter(Boolean)
              .join(" · ")}
          </span>
          <h1
            className={`mt-3 font-display text-4xl leading-[0.9] tracking-tight [text-shadow:0_2px_12px_rgba(0,0,0,0.5)] sm:text-6xl ${xmas ? "pb-6" : ""}`}
          >
            {run.title}
          </h1>
          {run.collaborator && (
            <div className="mt-4 flex max-w-full items-stretch gap-3">
              <span className="w-1 shrink-0 rounded-full bg-amber-300" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/70">
                  In collaboration with
                </p>
                <p className="font-display text-xl leading-tight tracking-wide text-amber-300 sm:text-2xl">
                  {run.collaborator}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      )}

      <div className="mx-auto max-w-3xl px-6 sm:px-8">
        {xmas && !closed && <ChristmasRunPanel run={run} />}
        {!xmas && !notYetOpen && !closed && !isFull && (
          <div className="mt-6">
            <SaleBanner run={run} />
            <ReopenedBanner run={run} />
            <FreeBanner run={run} />
          </div>
        )}
        {!closed && (
          <div className="mt-4 empty:hidden">
            <MoviePerk run={run} variant="banner" />
          </div>
        )}
        {/* Plain div, not Reveal: this card sits above the fold right at
            page load, and Reveal's scroll-triggered whileInView animation
            can get stuck at its initial (faded, offset) state for content
            that's already in the viewport on mount. */}
        <CollabPoster run={run} />
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm sm:grid-cols-4">
          <DetailStat icon={Calendar} label="Date" value={run.dateTba ? "Announced soon" : runDateLabel(run)} />
          <DetailStat icon={Zap} label="Time" value={run.time} />
          <DetailStat
            icon={Users}
            label="Spots"
            value={
              closed
                ? "Closed"
                : isFull
                ? "Full"
                : run.uncapped
                ? notYetOpen ? "Opens soon" : "Open"
                : `${ticketsLeft(run)} of ${ticketsTotal(run)}${run.pairOnly ? " duo tickets" : ""} left`
            }
          />
          <DetailStat
            icon={TicketIcon}
            label="Fee"
            value={
              notYetOpen && !xmas
                ? "TBA"
                : run.feeInr === 0
                ? (
                    <span className="flex items-baseline gap-1.5">
                      {run.originalFeeInr ? (
                        <span className="text-ink/40 line-through decoration-brick decoration-2">
                          ₹{run.originalFeeInr}
                        </span>
                      ) : null}
                      <span className="font-extrabold uppercase text-brick">Free</span>
                    </span>
                  )
                : `₹${run.feeInr}`
            }
          />
        </div>

        {/* Plain divs below too, for the same reason as the stat card:
            this whole page is short enough that "below the fold" content
            is effectively on-screen at mount, where Reveal's whileInView
            trigger can silently never fire. */}
        <div className="mt-8">
          <h2 className="font-display text-2xl tracking-wide text-ink">
            About this run
          </h2>
          <p className="mt-2 text-ink/70">{run.description}</p>
          <TurfSocialPlan run={run} />
          {run.requiresDetails && (
            <RunRatingStats
              runId={run.id}
              refreshKey={myTicket?.mentalHealthRating ?? null}
            />
          )}

          {run.startLat !== null && run.startLng !== null ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-ink/10">
              <LocationRow
                icon={MapPin}
                kicker="Start"
                name={run.startLabel ?? run.location}
                lat={run.startLat}
                lng={run.startLng}
              />
              {run.endLat !== null && run.endLng !== null && (
                <>
                  <div className="ml-[1.65rem] h-3 w-px border-l-2 border-dashed border-ink/20" />
                  <LocationRow
                    icon={Flag}
                    kicker="Turf session"
                    name={run.endLabel ?? "Turf"}
                    lat={run.endLat}
                    lng={run.endLng}
                  />
                </>
              )}
            </div>
          ) : (
            <div className="mt-4 flex items-center gap-2 text-sm text-ink/70">
              <MapPin className="h-4 w-4 shrink-0 text-brick" />
              {run.location}
            </div>
          )}
        </div>

        <RunLeaderboard
          runId={run.id}
          results={results} multiDistance={run.distanceKm === 0}
          distanceKm={run.distanceKm}
        />

        <div className="mt-10">
          <AnimatePresence mode="wait">
            {registered || justRegistered ? (
              <motion.div
                key="ticket"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                {run.startsAt && !closed && !myTicket?.checkedInAt && (
                  <RegistrationCountdown startsAt={run.startsAt} />
                )}
                <h2 className="mb-3 font-display text-2xl tracking-wide text-ink">
                  Your Ticket
                </h2>
                {myTicket && run.pairOnly && (
                  <DuoPartnerNote registrationId={myTicket.id} />
                )}
                {myTicket && (
                  <UnwrapReveal
                    wrapped={CHRISTMAS && justRegistered}
                    label={run.pairOnly ? "Your duo ticket is under the tree" : "Your ticket is under the tree"}
                  >
                  <Ticket
                    run={run}
                    registrationId={myTicket.id}
                    bibNumber={myTicket.bibNumber}
                    runnerName={user?.name ?? "Runner"}
                    checkedInAt={myTicket.checkedInAt}
                    startedAt={myTicket.startedAt}
                    finishedAt={myTicket.finishedAt}
                    chosenDistanceKm={myTicket.chosenDistanceKm}
                  />
                  {runEvent && !closed && !myTicket.finishedAt && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <AddToCalendar event={runEvent} label="Add run to calendar" />
                      <span className="text-xs text-ink/50">We&apos;ll nudge you 90 min before.</span>
                    </div>
                  )}
                  </UnwrapReveal>
                )}
                {myTicket &&
                  run.requiresDetails &&
                  myTicket.mentalHealthRating == null && (
                    <RatingPrompt
                      registrationId={myTicket.id}
                      onSaved={(r) =>
                        addRegistration({ ...myTicket, mentalHealthRating: r })
                      }
                    />
                  )}
              </motion.div>
            ) : (
              <motion.div key="cta" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {!isFull && !closed && run.startsAt && (
                  <RegistrationCountdown startsAt={run.startsAt} />
                )}
                {!xmas && !isFull && !closed && run.registrationOpensAt && (
                  <RegistrationOpensCountdown opensAt={run.registrationOpensAt} />
                )}
                {notYetOpen && !closed && !isFull && opensEvent && (
                  <div className="mb-4 flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-xmas/40 bg-xmas/5 p-3">
                    <span aria-hidden className="bell-ring text-xl">🔔</span>
                    <p className="min-w-0 flex-1 text-xs font-semibold text-ink/70">
                      Don&apos;t miss the drop. Set a reminder for when registrations open.
                    </p>
                    <AddToCalendar event={opensEvent} label="Remind me" align="right" />
                  </div>
                )}
                {CHRISTMAS && canSignUp && <RegistrationSteps steps={steps} />}
                {user && run.requiresDetails && !closed && !isFull && !notYetOpen && (
                  <RegistrationDetailsForm
                    value={{ ...details, fullName: details.fullName || user.name }}
                    onChange={setDetails}
                    error={formError}
                  />
                )}
                {user && run.pairOnly && !closed && !isFull && !notYetOpen && (
                  <PlusOnePicker
                    run={run}
                    myName={user.name}
                    solo={soloMode}
                    onSoloChange={(v) => {
                      setSoloMode(v);
                      if (v) setPartner(null);
                    }}
                    onChange={setPartner}
                  />
                )}
                {user && !closed && !isFull && !notYetOpen && (
                  <label className="mb-4 flex items-start gap-3 text-xs leading-relaxed text-ink/70">
                    <input
                      type="checkbox"
                      checked={agreed}
                      onChange={(e) => setAgreed(e.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-brick"
                    />
                    <span>
                      I am fit to run and take part at my own risk. I accept the{" "}
                      <Link href="/terms" target="_blank" className="font-semibold text-brick underline underline-offset-2">
                        Terms
                      </Link>
                      ,{" "}
                      <Link href="/refunds" target="_blank" className="font-semibold text-brick underline underline-offset-2">
                        Refund Policy
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" target="_blank" className="font-semibold text-brick underline underline-offset-2">
                        Privacy Policy
                      </Link>
                      , and consent to Verve using my name and details to run
                      this event.
                    </span>
                  </label>
                )}
                <div className="relative">
                {CHRISTMAS && canSignUp && (
                  <>
                    <span aria-hidden className="pointer-events-none absolute inset-y-0 left-8 z-10 w-3 bg-gradient-to-r from-[#c9952f] via-[#f3d27a] to-[#c9952f] opacity-90" />
                    <span aria-hidden className="gift-wobble pointer-events-none absolute -top-4 left-[1.05rem] z-10 text-3xl drop-shadow">
                      🎀
                    </span>
                  </>
                )}
                <Button
                  onClick={startRegister}
                  variant="brick"
                  size="lg"
                  className="w-full"
                  disabled={
                    closed ||
                    isFull ||
                    registering ||
                    notYetOpen ||
                    detailsInvalid ||
                    (run.pairOnly && !!user && !partner && !soloMode) ||
                    (!!user && !agreed)
                  }
                >
                  {closed
                    ? "Registration closed"
                    : isFull
                    ? xmas
                      ? "Sold out 🎉"
                      : "Run is full, no cap"
                    : notYetOpen
                    ? xmas
                      ? "Opens tonight at 12:00 AM"
                      : "Registration not open yet"
                    : run.feeInr === 0
                    ? "RSVP - Free, lock in"
                    : run.pairOnly && !user
                    ? `Register your duo - ₹${run.feeInr}`
                    : run.pairOnly
                    ? soloMode
                      ? `Register solo - ₹${run.feeInr}`
                      : partner
                      ? `Register you + ${partner.name.split(" ")[0]} - ₹${run.feeInr}`
                      : "Add your plus-one to continue"
                    : `Register - ₹${run.feeInr}`}
                </Button>
                </div>
                {formError && !run.requiresDetails && (
                  <p role="alert" className="mt-2 text-center text-sm font-semibold text-brick">
                    {formError}
                  </p>
                )}
                {!user && ready && (
                  <p className="mt-2 text-center text-xs text-ink/50">
                    You&apos;ll be asked to sign in first.
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <div className="mt-6 text-center">
          <a
            href={`mailto:patilsmit2006@gmail.com?subject=${encodeURIComponent(
              `Payment issue - ${run.title}`
            )}&body=${encodeURIComponent(
              `Hi,\n\nI'm having a payment-related issue with this run (e.g. money deducted but no ticket received).\n\nRun: ${run.title}\nDate: ${runDateLabel(run)}\n\nDetails:\n`
            )}`}
            className="text-xs font-semibold text-ink/50 underline underline-offset-4 hover:text-brick"
          >
            Facing a payment issue? Contact us
          </a>
        </div>
      </div>

      <AnimatePresence>
        {checkoutOpen && (
          <CheckoutModal
            run={run}
            partner={partner}
            solo={soloMode && !partner}
            onClose={() => setCheckoutOpen(false)}
            onSuccess={handlePaid}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailStat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center sm:items-start sm:text-left">
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brick/10">
        <Icon className="h-4 w-4 text-brick" />
      </div>
      <p className="text-sm font-semibold text-ink">{value}</p>
      <p className="text-[10px] uppercase tracking-wide text-ink/45">{label}</p>
    </div>
  );
}

// A run that dropped to free keeps its old price on screen, struck out, so
// the drop reads as a win rather than a quiet change.
function FreeBanner({ run }: { run: Run }) {
  if (run.feeInr !== 0 || !run.originalFeeInr) return null;
  return (
    <motion.div
      animate={{ scale: [1, 1.02, 1], rotate: [-0.6, 0.6, -0.6] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
      className="mb-4 overflow-hidden rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-brick via-brick-dark to-ink p-4 text-cream shadow-lg shadow-brick/30 sm:p-5"
    >
      <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wide text-ink">
        Price just dropped
      </span>
      <div className="mt-2 flex items-baseline gap-3">
        <span className="font-display text-6xl tracking-wide text-amber-300">FREE</span>
        <span className="text-2xl font-semibold text-cream/50 line-through decoration-amber-400 decoration-4">
          ₹{run.originalFeeInr}
        </span>
      </div>
      <p className="mt-1 text-sm font-bold text-amber-300">
        Zero rupees. Lock in your spot, no cap.
      </p>
    </motion.div>
  );
}
