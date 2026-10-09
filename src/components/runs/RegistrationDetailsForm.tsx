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
};

type Field = {
  key: keyof RegistrationDetails;
  label: string;
  icon: LucideIcon;
  type: string;
  autoComplete: string;
  inputMode?: "tel" | "email" | "text";
  placeholder: string;
  ok: (v: string) => boolean;
  wide?: boolean;
};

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
          All fields are required to register. Shared only with the Verve and
          NSS organisers.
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

        {error && (
          <p role="alert" className="mt-3 text-sm font-semibold text-brick">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
