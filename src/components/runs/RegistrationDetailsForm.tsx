"use client";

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

const FIELDS: {
  key: keyof RegistrationDetails;
  label: string;
  type: string;
  autoComplete: string;
  inputMode?: "tel" | "email" | "text";
  placeholder: string;
}[] = [
  { key: "fullName", label: "Name", type: "text", autoComplete: "name", placeholder: "Your full name" },
  { key: "rollNo", label: "Roll no.", type: "text", autoComplete: "off", placeholder: "e.g. 2305123" },
  { key: "phone", label: "Phone no.", type: "tel", autoComplete: "tel", inputMode: "tel", placeholder: "10-digit mobile number" },
  { key: "hostelName", label: "Hostel name", type: "text", autoComplete: "off", placeholder: "e.g. KP-7" },
  { key: "hostelEmail", label: "Hostel mail id", type: "email", autoComplete: "email", inputMode: "email", placeholder: "you@kiit.ac.in" },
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
  return (
    <div className="mb-4 rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
      <p className="font-display text-xl tracking-wide text-ink">Your details</p>
      <p className="mt-0.5 text-xs text-ink/55">
        All fields are required to register. Shared only with the Verve and NSS organisers.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {FIELDS.map((f) => (
          <label
            key={f.key}
            className={`block ${f.key === "hostelEmail" ? "sm:col-span-2" : ""}`}
          >
            <span className="text-[11px] font-bold uppercase tracking-widest text-ink/50">
              {f.label}
            </span>
            <input
              type={f.type}
              inputMode={f.inputMode}
              autoComplete={f.autoComplete}
              placeholder={f.placeholder}
              value={value[f.key]}
              onChange={(e) => onChange({ ...value, [f.key]: e.target.value })}
              required
              className="mt-1 w-full rounded-xl border border-ink/15 bg-cream/40 px-3.5 py-2.5 text-base text-ink outline-none focus:border-brick"
            />
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm font-semibold text-brick">
          {error}
        </p>
      )}
    </div>
  );
}
