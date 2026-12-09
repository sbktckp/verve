import type { RunRow } from "@/lib/mappers";
import { EMPTY_RUN, type RunForm } from "@/components/admin/RunEditor";

const local = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  // The server renders in UTC but admins are on IST: shift so the field shows IST.
  const ist = new Date(d.getTime() + 330 * 60000);
  return `${ist.getUTCFullYear()}-${p(ist.getUTCMonth() + 1)}-${p(ist.getUTCDate())}T${p(ist.getUTCHours())}:${p(ist.getUTCMinutes())}`;
};
const str = (v: unknown) => (v === null || v === undefined ? "" : String(v));

export function formFromRow(r: RunRow): RunForm {
  return {
    ...EMPTY_RUN,
    id: r.id,
    title: r.title,
    description: r.description,
    date: r.date_tba ? "" : r.date,
    dateTba: !!r.date_tba,
    time: r.time,
    startsAt: local(r.starts_at),
    registrationOpensAt: local(r.registration_opens_at),
    location: r.location,
    startLabel: str(r.start_label),
    startLat: str(r.start_lat),
    startLng: str(r.start_lng),
    endLabel: str(r.end_label),
    endLat: str(r.end_lat),
    endLng: str(r.end_lng),
    distanceKm: str(r.distance_km),
    pace: r.pace,
    feeInr: str(r.fee_inr),
    originalFeeInr: str(r.original_fee_inr),
    priceTiers: (r.price_tiers ?? []).map((t) => ({ upTo: String(t.upTo), fee: String(t.fee), hidden: !!t.hidden })),
    spotsTotal: r.spots_total >= 500 ? "100" : String(r.spots_total),
    uncapped: r.spots_total >= 500,
    pairOnly: !!r.pair_only,
    requiresDetails: !!r.requires_details,
    image: r.image,
    collaborator: str(r.collaborator),
    moreInfoUrl: str(r.more_info_url),
    visibleToEmail: str(r.visible_to_email),
  };
}
