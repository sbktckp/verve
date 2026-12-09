import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";
import { parseRunInput, toRow } from "@/lib/runInput";

// Admin: update every editable field of a run.
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }
  const { id } = await params;
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const parsed = parseRunInput(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: 400 });

  const admin = createAdminClient();
  const { data: updated, error } = await admin
    .from("runs")
    .update(toRow(parsed.value))
    .eq("id", id)
    .select("id");
  if (error) {
    console.error("update run failed:", error);
    return NextResponse.json({ error: "Couldn't save the run." }, { status: 500 });
  }
  if (!updated?.length) return NextResponse.json({ error: "Run not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

// Admin: delete a run, only while nobody has registered for it.
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await getAdminEmail())) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }
  const { id } = await params;
  const admin = createAdminClient();
  const { count } = await admin
    .from("registrations")
    .select("id", { count: "exact", head: true })
    .eq("run_id", id);
  if (count && count > 0) {
    return NextResponse.json(
      { error: `This run has ${count} registration${count === 1 ? "" : "s"}, so it can't be deleted. Hide it instead.` },
      { status: 409 }
    );
  }
  const { error } = await admin.from("runs").delete().eq("id", id);
  if (error) {
    console.error("delete run failed:", error);
    return NextResponse.json({ error: "Couldn't delete the run." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
