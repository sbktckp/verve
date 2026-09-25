import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const ALLOWED_DISTANCES = [3, 5, 7];

// One-time distance choice for a multi-distance run. Runners have no update
// policy on registrations (so they can't touch their own timing), so the write
// goes through here: ownership is checked with the user's session, then the
// column is set only while it is still null, which makes the choice final.
export async function POST(request: Request) {
  const { registrationId, distanceKm } = await request.json();
  if (!registrationId || !ALLOWED_DISTANCES.includes(distanceKm)) {
    return NextResponse.json(
      { error: "Pick 3, 5 or 7 km" },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const { data: registration } = await supabase
    .from("registrations")
    .select("id, chosen_distance_km, checked_in_at")
    .eq("id", registrationId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!registration) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  if (registration.chosen_distance_km !== null) {
    return NextResponse.json(
      { error: "Distance is already locked in" },
      { status: 409 }
    );
  }

  const { data: updated, error } = await createAdminClient()
    .from("registrations")
    .update({ chosen_distance_km: distanceKm })
    .eq("id", registration.id)
    .is("chosen_distance_km", null)
    .select("chosen_distance_km");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!updated?.length) {
    return NextResponse.json(
      { error: "Distance is already locked in" },
      { status: 409 }
    );
  }

  return NextResponse.json({ distanceKm });
}
