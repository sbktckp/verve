import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { getRun } from "@/lib/supabase/queries";
import { formatRunDateLong } from "@/lib/format";

type RegistrationRow = {
  id: string;
  user_id: string;
  user_email: string | null;
  bib_number: string;
  paid: boolean;
  created_at: string;
  started_at: string | null;
  finished_at: string | null;
};

export default async function AdminRunRegistrationsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  const run = await getRun(id);
  if (!run) notFound();

  const { data: registrations } = await supabase
    .from("registrations")
    .select(
      "id, user_id, user_email, bib_number, paid, created_at, started_at, finished_at"
    )
    .eq("run_id", id)
    .order("created_at", { ascending: true });

  const rows = (registrations ?? []) as RegistrationRow[];

  const { data: profiles } = rows.length
    ? await supabase
        .from("profiles")
        .select("id, name")
        .in(
          "id",
          rows.map((r) => r.user_id)
        )
    : { data: [] };

  const nameByUserId = new Map(
    (profiles ?? []).map((p) => [p.id as string, p.name as string])
  );

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <Link
        href="/admin/runs"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink/60"
      >
        <ArrowLeft className="h-4 w-4" /> All runs
      </Link>

      <span className="mt-4 block text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        {run.title}
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        {formatRunDateLong(run.date)} · {run.time} · {rows.length} registered
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">No registrations yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Name
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Email
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Bib
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Paid
                  </th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">
                    Registered
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-ink/5 last:border-0"
                  >
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      {nameByUserId.get(r.user_id) ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.user_email ?? "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.bib_number}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          r.paid
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {r.paid ? "Paid" : "Unpaid"}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/50">
                      {new Date(r.created_at).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
