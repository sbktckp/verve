import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminEmail } from "@/lib/adminAuth";

// Admin: add (POST), update (PATCH) or delete (DELETE) an expense.
type Body = {
  id?: string;
  runId?: string | null;
  category?: string;
  description?: string;
  amountInr?: number;
  status?: string;
  incurredOn?: string;
};

function missingTable(error: { code?: string; message?: string } | null) {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

export async function POST(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as Body;
  const amount = Number(b.amountInr);
  const category = (b.category ?? "").trim();
  if (!category) return NextResponse.json({ error: "Pick a category." }, { status: 400 });
  if (!Number.isInteger(amount) || amount < 0) {
    return NextResponse.json({ error: "Amount must be a whole number of rupees." }, { status: 400 });
  }
  const status = b.status === "paid" ? "paid" : "planned";
  const row: Record<string, unknown> = {
    run_id: b.runId || null,
    category,
    description: (b.description ?? "").trim().slice(0, 200),
    amount_inr: amount,
    status,
  };
  if (b.incurredOn && /^\d{4}-\d{2}-\d{2}$/.test(b.incurredOn)) row.incurred_on = b.incurredOn;
  const { error } = await createAdminClient().from("run_expenses").insert(row);
  if (error) {
    if (missingTable(error)) {
      return NextResponse.json({ error: "Expenses aren't set up yet. Run migration 0097 first." }, { status: 503 });
    }
    console.error("add expense failed:", error);
    return NextResponse.json({ error: "Couldn't save it." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as Body;
  if (!b.id || (b.status !== "paid" && b.status !== "planned")) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
  const { error } = await createAdminClient()
    .from("run_expenses")
    .update({ status: b.status, ...(b.status === "paid" ? { incurred_on: new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) } : {}) })
    .eq("id", b.id);
  if (error) return NextResponse.json({ error: "Couldn't update it." }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await getAdminEmail())) return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  const b = (await request.json().catch(() => ({}))) as Body;
  if (!b.id) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const { error } = await createAdminClient().from("run_expenses").delete().eq("id", b.id);
  if (error) return NextResponse.json({ error: "Couldn't delete it." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
