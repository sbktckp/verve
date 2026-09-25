import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const BUCKETS = ["avatars", "progress-screenshots"];

// Erases the signed-in user's account. Deleting the auth user cascades to the
// profile, registrations, seat holds, progress submissions, comments and
// activity rows; uploaded files live in storage, which the cascade does not
// reach, so they are removed first. Payment records are retained by Razorpay
// as the law requires (see the privacy policy).
export async function POST(request: Request) {
  const { confirm } = await request.json().catch(() => ({}));
  if (confirm !== true) {
    return NextResponse.json({ error: "Confirmation required" }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const admin = createAdminClient();

  for (const bucket of BUCKETS) {
    const { data: files, error: listError } = await admin.storage
      .from(bucket)
      .list(user.id, { limit: 1000 });
    if (listError) {
      return NextResponse.json({ error: listError.message }, { status: 500 });
    }
    if (files?.length) {
      const { error: removeError } = await admin.storage
        .from(bucket)
        .remove(files.map((f) => `${user.id}/${f.name}`));
      if (removeError) {
        return NextResponse.json({ error: removeError.message }, { status: 500 });
      }
    }
  }

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
