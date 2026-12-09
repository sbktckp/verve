import { createAdminClient } from "@/lib/supabase/admin";
import AnnouncementsManager from "@/components/admin/AnnouncementsManager";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AdminAnnouncementsPage() {
  const { data } = await createAdminClient()
    .from("announcements")
    .select("id, title, body, pinned, created_at")
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false });
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-5 py-8 sm:px-8 sm:py-10">
      <PageHeader title="Announcements" subtitle="Posts shown on the community page." />
      <AnnouncementsManager
        items={(data ?? []).map((a) => ({
          id: a.id as string,
          title: a.title as string,
          body: a.body as string,
          pinned: a.pinned as boolean,
          createdAt: a.created_at as string,
        }))}
      />
    </div>
  );
}
