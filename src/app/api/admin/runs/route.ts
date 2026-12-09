import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";
import { parseRunInput, slugify, toRow } from "@/lib/runInput";

// Admin: create a run.
export async function POST(request: Request) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = parseRunInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const admin = createAdminClient();
  const base = slugify(typeof body.id === "string" && body.id.trim() ? body.id : parsed.value.title);
  if (!base) return NextResponse.json({ error: "Give the run a title." }, { status: 400 });

  let id = base;
  for (let i = 2; i < 20; i++) {
    const { data } = await admin.from("runs").select("id").eq("id", id).maybeSingle();
    if (!data) break;
    id = `${base}-${i}`;
  }
  const { error } = await admin.from("runs").insert({ id, ...toRow(parsed.value) });
  if (error) {
    console.error("create run failed:", error);
    return NextResponse.json({ error: "Couldn't create the run." }, { status: 500 });
  }
  return NextResponse.json({ ok: true, id });
}
