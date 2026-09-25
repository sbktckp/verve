import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ADMIN_EMAILS } from "@/lib/admin";

const ALLOWED_DISTANCES = [3, 5, 7];

// Admin override of a runner's distance: set or change it any time, unlike the
// runner's own one-time choice at /api/registrations/distance. Null clears it.
export async function POST(request: Request) {
  const { registrationId, distanceKm } = await request.json();
  if (
    !registrationId ||
    (distanceKm !== null && !ALLOWED_DISTANCES.includes(distanceKm))
  ) {
    return NextResponse.json({ error: "Pick 3, 5 or 7 km" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const { data, error } = await createAdminClient()
    .from("registrations")
    .update({ chosen_distance_km: distanceKm })
    .eq("id", registrationId)
    .select("id");
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  if (!data?.length) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  return NextResponse.json({ distanceKm });
}
