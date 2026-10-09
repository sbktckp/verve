"use client";

import {
  Building2,
  Check,
  Hash,
  Mail,
  Phone,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import type { RegistrationDetails } from "@/lib/store";

const PHONE_RE = /^[6-9]\d{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Returns the first problem with the details, or null when they're good to
// submit. Values are expected to be trimmed already.
export function validateDetails(d: RegistrationDetails): string | null {
  if (!d.fullName) return "Enter your name.";
  if (!d.rollNo) return "Enter your roll number.";
  if (!PHONE_RE.test(d.phone.replace(/[\s-]/g, "")))
    return "Enter a valid 10-digit phone number.";
  if (!d.hostelName) return "Enter your hostel name.";
  if (!EMAIL_RE.test(d.hostelEmail)) return "Enter a valid hostel mail id.";
  return null;
}

export const EMPTY_DETAILS: RegistrationDetails = {
  fullName: "",
  rollNo: "",
  phone: "",
  hostelName: "",
  hostelEmail: "",
  mentalHealthRating: null,
};

type Field = {
  key: (typeof TEXT_KEYS)[number];
  label: string;
  icon: LucideIcon;
  type: string;
  autoComplete: string;
  inputMode?: "tel" | "email" | "text";
  placeholder: string;
  ok: (v: string) => boolean;
  wide?: boolean;
};

const TEXT_KEYS = ["fullName", "rollNo", "phone", "hostelName", "hostelEmail"] as const;
const FIELDS: Field[] = [
  { key: "fullName", label: "Name", icon: User, type: "text", autoComplete: "name", placeholder: "Your full name", ok: (v) => v.trim().length > 0, wide: true },
  { key: "rollNo", label: "Roll no.", icon: Hash, type: "text", autoComplete: "off", placeholder: "e.g. 2305123", ok: (v) => v.trim().length > 0 },
  { key: "phone", label: "Phone no.", icon: Phone, type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "10-digit mobile", ok: (v) => PHONE_RE.test(v.replace(/[\s-]/g, "")) },
  { key: "hostelName", label: "Hostel name", icon: Building2, type: "text", autoComplete: "off", placeholder: "e.g. KP-7", ok: (v) => v.trim().length > 0 },
  { key: "hostelEmail", label: "Hostel mail id", icon: Mail, type: "email", autoComplete: "email", inputMode: "email", placeholder: "you@kiit.ac.in", ok: (v) => EMAIL_RE.test(v.trim()) },
];

export default function RegistrationDetailsForm({
  value,
  onChange,
  error,
}: {
  value: RegistrationDetails;
  onChange: (next: RegistrationDetails) => void;
  error: string | null;
}) {
  const done = FIELDS.filter((f) => f.ok(value[f.key])).length;

  return (
    <div className="mb-4 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
      <div className="h-1.5 bg-ink/5">
        <div
          className="h-full bg-brick transition-all duration-300"
          style={{ width: `${(done / FIELDS.length) * 100}%` }}
        />
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-baseline justify-between gap-3">
          <p className="font-display text-xl tracking-wide text-ink">
            Your details
          </p>
          <span className="shrink-0 text-xs font-bold tabular-nums text-brick">
            {done}/{FIELDS.length} done
          </span>
        </div>
        <p className="mt-0.5 text-xs text-ink/55">
          Name, roll no., phone, hostel name and hostel mail id are needed to
          register. Shared only with the Verve and NSS organisers.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {FIELDS.map((f) => {
            const valid = f.ok(value[f.key]);
            const Icon = f.icon;
            return (
              <label
                key={f.key}
                className={`block ${f.wide || f.key === "hostelEmail" ? "sm:col-span-2" : ""}`}
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-ink/50">
                  {f.label}
                </span>
                <span className="relative mt-1 block">
                  <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/35" />
                  <input
                    type={f.type}
                    inputMode={f.inputMode}
                    autoComplete={f.autoComplete}
                    placeholder={f.placeholder}
                    value={value[f.key]}
                    onChange={(e) =>
                      onChange({ ...value, [f.key]: e.target.value })
                    }
                    required
                    // 16px+ on phones so iOS doesn't zoom into the field.
                    className={`h-12 w-full rounded-xl border bg-cream/40 pl-10 pr-10 text-base text-ink outline-none transition-colors placeholder:text-ink/30 focus:bg-white ${
                      valid
                        ? "border-emerald-500/50 focus:border-emerald-500"
                        : "border-ink/15 focus:border-brick"
                    }`}
                  />
                  {valid && (
                    <Check className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-600" />
                  )}
                </span>
              </label>
            );
          })}
        </div>

        <RatingSlider
          value={value.mentalHealthRating}
          onChange={(r) => onChange({ ...value, mentalHealthRating: r })}
        />

        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-brick">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

const RATING_LABEL: Record<number, string> = {
  1: "Really struggling",
  2: "Struggling",
  3: "Low",
  4: "Not great",
  5: "Okay",
  6: "Decent",
  7: "Good",
  8: "Great",
  9: "Really good",
  10: "Thriving",
};

// Optional self-rating. Stays "unset" (null) until the runner moves it, and
// can be cleared again, so skipping it never records a value.
function RatingSlider({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (next: number | null) => void;
}) {
  const [touched, setTouched] = useState(value !== null);
  const shown = value ?? 5;
  return (
    <div className="mt-5 rounded-xl bg-cream/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold leading-snug text-ink">
            How would you rate your mental health right now?
          </p>
          <p className="mt-0.5 text-xs text-ink/50">
            1 is rough, 10 is great.
          </p>
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-2xl tabular-nums transition-colors ${
            value === null ? "bg-ink/10 text-ink/30" : "bg-brick text-cream"
          }`}
        >
          {value ?? "–"}
        </span>
      </div>
      <input
        type="range"
        min={1}
        max={10}
        step={1}
        value={shown}
        aria-label="Mental health rating from 1 to 10"
        onChange={(e) => {
          setTouched(true);
          onChange(Number(e.target.value));
        }}
        className={`mt-4 h-8 w-full cursor-pointer accent-brick transition-opacity ${
          touched && value !== null ? "" : "opacity-50"
        }`}
      />
      <div className="mt-1 flex items-center justify-between text-[11px] font-semibold text-ink/50">
        <span>1</span>
        <span className="text-ink/70">
          {value === null ? "Slide to answer" : RATING_LABEL[value]}
        </span>
        <span>10</span>
      </div>
      {value !== null && (
        <button
          type="button"
          onClick={() => {
            setTouched(false);
            onChange(null);
          }}
          className="mt-2 text-xs font-semibold text-ink/50 underline underline-offset-2 hover:text-brick"
        >
          Clear, skip this
        </button>
      )}
    </div>
  );
}
