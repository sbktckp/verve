import type { PriceTier } from "@/lib/mappers";

// The editable shape of a run, as the admin form sends it. Validated here on
// the server (never trust the client), then mapped to database columns.
export type RunInput = {
  id?: string;
  title: string;
  date: string;
  dateTba: boolean;
  time: string;
  location: string;
  distanceKm: number;
  pace: string;
  description: string;
  image: string;
  feeInr: number;
  originalFeeInr: number | null;
  priceTiers: PriceTier[];
  spotsTotal: number;
  startsAt: string | null;
  registrationOpensAt: string | null;
  startLabel: string | null;
  startLat: number | null;
  startLng: number | null;
  endLabel: string | null;
  endLat: number | null;
  endLng: number | null;
  collaborator: string | null;
  moreInfoUrl: string | null;
  visibleToEmail: string | null;
  requiresDetails: boolean;
  pairOnly: boolean;
};

const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const n = (v: unknown) =>
  v === null || v === "" || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN;
const iso = (v: unknown) => {
  const t = s(v);
  if (!t) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? "invalid" : d.toISOString();
};

export function slugify(title: string) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function parseRunInput(
  raw: Record<string, unknown>
): { ok: true; value: RunInput } | { ok: false; error: string } {
  const title = s(raw.title);
  if (title.length < 3) return { ok: false, error: "Give the run a title." };
  const dateTba = raw.dateTba === true;
  const date = s(raw.date) || "2099-12-31";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { ok: false, error: "Pick a valid date." };
  if (!dateTba && !s(raw.date)) return { ok: false, error: "Pick a date, or mark it as to be announced." };

  const distanceKm = Number(raw.distanceKm);
  if (!(distanceKm > 0 && distanceKm < 500)) return { ok: false, error: "Distance must be above 0 km." };
  const feeInr = Number(raw.feeInr);
  if (!Number.isInteger(feeInr) || feeInr < 0) return { ok: false, error: "Price must be a whole number of rupees (0 for free)." };
  const spotsTotal = Number(raw.spotsTotal);
  if (!Number.isInteger(spotsTotal) || spotsTotal < 1) return { ok: false, error: "Capacity must be at least 1." };

  const tiersRaw = Array.isArray(raw.priceTiers) ? raw.priceTiers : [];
  const priceTiers: PriceTier[] = [];
  let prev = 0;
  for (const t of tiersRaw as Record<string, unknown>[]) {
    const upTo = Number(t.upTo);
    const fee = Number(t.fee);
    if (!Number.isInteger(upTo) || !Number.isInteger(fee) || fee < 0 || upTo <= prev) {
      return { ok: false, error: "Price steps must go up in seat count (each one higher than the last) with whole-rupee prices." };
    }
    prev = upTo;
    priceTiers.push({ upTo, fee, ...(t.hidden === true ? { hidden: true } : {}) });
  }

  const startsAt = iso(raw.startsAt);
  const opensAt = iso(raw.registrationOpensAt);
  if (startsAt === "invalid" || opensAt === "invalid") return { ok: false, error: "A date or time is not valid." };

  const nums = [n(raw.startLat), n(raw.startLng), n(raw.endLat), n(raw.endLng), n(raw.originalFeeInr)];
  if (nums.some((x) => Number.isNaN(x))) return { ok: false, error: "A number field is not valid." };

  const url = s(raw.moreInfoUrl);
  if (url && !/^https?:\/\//.test(url)) return { ok: false, error: "The info link must start with https://" };
  const image = s(raw.image) || "sunrise";
  if (!/^(\/[\w\-./]+|https:\/\/\S+|[a-z]+)$/.test(image)) return { ok: false, error: "The poster is not valid." };

  return {
    ok: true,
    value: {
      title,
      date,
      dateTba,
      time: s(raw.time) || "TBA",
      location: s(raw.location) || "To be announced",
      distanceKm,
      pace: s(raw.pace) || "All paces",
      description: s(raw.description),
      image,
      feeInr,
      originalFeeInr: nums[4],
      priceTiers,
      spotsTotal,
      startsAt,
      registrationOpensAt: opensAt,
      startLabel: s(raw.startLabel) || null,
      startLat: nums[0],
      startLng: nums[1],
      endLabel: s(raw.endLabel) || null,
      endLat: nums[2],
      endLng: nums[3],
      collaborator: s(raw.collaborator) || null,
      moreInfoUrl: url || null,
      visibleToEmail: s(raw.visibleToEmail) || null,
      requiresDetails: raw.requiresDetails === true,
      pairOnly: raw.pairOnly === true,
    },
  };
}

export function toRow(v: RunInput) {
  return {
    title: v.title,
    date: v.date,
    date_tba: v.dateTba,
    time: v.time,
    location: v.location,
    distance_km: v.distanceKm,
    pace: v.pace,
    description: v.description,
    image: v.image,
    fee_inr: v.feeInr,
    original_fee_inr: v.originalFeeInr,
    price_tiers: v.priceTiers,
    spots_total: v.spotsTotal,
    starts_at: v.startsAt,
    registration_opens_at: v.registrationOpensAt,
    start_label: v.startLabel,
    start_lat: v.startLat,
    start_lng: v.startLng,
    end_label: v.endLabel,
    end_lat: v.endLat,
    end_lng: v.endLng,
    collaborator: v.collaborator,
    more_info_url: v.moreInfoUrl,
    visible_to_email: v.visibleToEmail,
    requires_details: v.requiresDetails,
    pair_only: v.pairOnly,
  };
}
