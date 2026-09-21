import { notFound } from "next/navigation";
import type { Metadata } from "next";
import RunDetail from "@/components/runs/RunDetail";
import { getRun, getRunResults } from "@/lib/supabase/queries";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) return {};
  return {
    title: run.title,
    description: run.description,
  };
}

export default async function RunDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const run = await getRun(id);
  if (!run) notFound();

  const results = await getRunResults(run.id);

  return <RunDetail run={run} results={results} />;
}
