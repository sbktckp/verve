import { notFound } from "next/navigation";
import RunDetail from "@/components/runs/RunDetail";
import { getRun } from "@/lib/supabase/queries";

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  return <RunDetail run={run} />;
}
