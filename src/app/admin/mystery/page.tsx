import { redirect } from "next/navigation";
import { Sparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";

type Row = {
  id: string;
  user_email: string | null;
  user_name: string | null;
  created_at: string;
};

export default async function AdminMysteryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  const { data } = await supabase
    .from("mystery_interest")
    .select("id, user_email, user_name, created_at")
    .order("created_at", { ascending: false });
  const rows = (data ?? []) as Row[];

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 flex items-center gap-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        <Sparkles className="h-8 w-8 text-brick" /> Mystery interest
      </h1>
      <p className="mt-3 text-sm text-ink/60">
        Everyone who tapped &quot;I&apos;m interested&quot; on the 11 Oct teaser card, newest first.
        {rows.length > 0 && (
          <span className="ml-1 font-semibold text-ink">{rows.length} total.</span>
        )}
      </p>

      <div className="mt-6 overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-sm">
        {rows.length === 0 ? (
          <p className="p-6 text-sm text-ink/50">Nobody yet, it&apos;s giving empty.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/10 text-xs uppercase tracking-wide text-ink/45">
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">Name</th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">Email</th>
                  <th className="whitespace-nowrap px-5 py-3 font-semibold">Tapped in</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-ink/5 last:border-0">
                    <td className="whitespace-nowrap px-5 py-3 font-medium text-ink">
                      {r.user_name ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {r.user_email ?? "N/A"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3 text-ink/70">
                      {new Date(r.created_at).toLocaleString()}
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
