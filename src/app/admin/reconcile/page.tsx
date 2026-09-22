import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ADMIN_EMAILS } from "@/lib/admin";
import ReconcilePanel from "@/components/admin/ReconcilePanel";

export default async function AdminReconcilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !ADMIN_EMAILS.includes(user.email)) {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-3xl px-6 py-10 sm:px-8 sm:py-14">
      <span className="text-xs font-bold uppercase tracking-widest text-brick">
        Admin
      </span>
      <h1 className="mt-2 font-display text-4xl leading-[0.95] tracking-tight text-ink sm:text-5xl">
        Reconcile Payments, no cap
      </h1>
      <p className="mt-2 text-sm text-ink/60">
        Cross-checks every captured Razorpay payment against registrations
        and creates a ticket for any that are missing one — safe to run
        repeatedly, it never creates a duplicate.
      </p>

      <div className="mt-8">
        <ReconcilePanel />
      </div>
    </div>
  );
}
