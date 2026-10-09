import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

// Late answer to the optional mental health question, for runners who skipped
// it at registration. Runners have no update policy on registrations, so the
// write goes through here: ownership is checked with the user's session, then
// the column is set only while it is still null.
export async function POST(request: Request) {
  const { registrationId, rating } = await request.json();
  if (
    !registrationId ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 10
  ) {
    return NextResponse.json({ error: "Pick a rating from 1 to 10" }, { status: 400 });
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
    .select("id, mental_health_rating")
    .eq("id", registrationId)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!registration) {
    return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
  }
  if (registration.mental_health_rating !== null) {
    return NextResponse.json({ rating: registration.mental_health_rating });
  }

  const { error } = await createAdminClient()
    .from("registrations")
    .update({ mental_health_rating: rating })
    .eq("id", registration.id)
    .is("mental_health_rating", null);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ rating });
}
