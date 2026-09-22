import { redirect } from "next/navigation";
import Link from "next/link";
import { Users } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import { getRuns } from "@/lib/supabase/queries";
import { formatRunDateLong } from "@/lib/format";

export default async function AdminRunsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  const runs = await getRuns();

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        Runs
      </h1>

      <div className="mt-6 space-y-3">
        {runs.length === 0 && (
          <p className="text-sm text-ink/50">No runs yet, it&apos;s quiet in here.</p>
        )}
        {runs.map((run) => (
          <Link
            key={run.id}
            href={`/admin/runs/${run.id}`}
            className="flex items-center justify-between gap-4 rounded-2xl border border-ink/10 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="min-w-0">
              <h2 className="font-display text-xl tracking-wide text-ink">
                {run.title}
              </h2>
              <p className="mt-1 text-sm text-ink/60">
                {formatRunDateLong(run.date)} · {run.time}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-brick/10 px-3 py-1.5 text-sm font-semibold text-brick">
              <Users className="h-4 w-4" />
              {run.spotsTaken}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
