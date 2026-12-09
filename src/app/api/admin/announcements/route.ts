import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";

// Admin: post (POST), pin/unpin (PATCH) or delete (DELETE) an announcement.
export async function POST(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as { title?: string; body?: string; pinned?: boolean };
  const title = (b.title ?? "").trim();
  const body = (b.body ?? "").trim();
  if (title.length < 3 || body.length < 3) {
    return NextResponse.json({ error: "Add a title and a message." }, { status: 400 });
  }
  const { error } = await createAdminClient()
    .from("announcements")
    .insert({ title, body, pinned: b.pinned === true });
  if (error) {
    console.error("post announcement failed:", error);
    return NextResponse.json({ error: "Couldn't post it." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as { id?: string; pinned?: boolean };
  if (!b.id || typeof b.pinned !== "boolean") return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { error } = await createAdminClient().from("announcements").update({ pinned: b.pinned }).eq("id", b.id);
  if (error) return NextResponse.json({ error: "Couldn't update it." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as { id?: string };
  if (!b.id) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { error } = await createAdminClient().from("announcements").delete().eq("id", b.id);
  if (error) return NextResponse.json({ error: "Couldn't delete it." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
