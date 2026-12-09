import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import type { RunRow } from "@/lib/mappers";
import { formFromRow } from "@/lib/runForm";
import RunEditor from "@/components/admin/RunEditor";
import { btnSecondary, PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function EditRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data } = await createAdminClient().from("runs").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader
        title={data.title}
        subtitle="Edit run. Changes go live as soon as you save."
        back={{ href: "/admin/runs", label: "All runs" }}
        actions={
          <>
            <Link href={`/runs/${id}`} target="_blank" className={btnSecondary}>
              View live page
            </Link>
            <Link href={`/admin/runs/${id}`} className={btnSecondary}>
              Registrations
            </Link>
          </>
        }
      />
      <RunEditor initial={formFromRow(data as RunRow)} isNew={false} />
    </div>
  );
}
