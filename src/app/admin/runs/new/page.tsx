import RunEditor, { EMPTY_RUN } from "@/components/admin/RunEditor";
import { PageHeader } from "@/components/admin/ui";

export default function NewRunPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="New run" subtitle="Fill this in and it goes live straight away." back={{ href: "/admin/runs", label: "All runs" }} />
      <RunEditor initial={EMPTY_RUN} isNew />
    </div>
  );
}
