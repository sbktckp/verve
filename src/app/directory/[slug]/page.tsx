import { notFound } from "next/navigation";
import EventDetail from "@/components/community/EventDetail";
import { getAnnouncementBySlug } from "@/lib/supabase/queries";

export default async function DirectoryEventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const announcement = await getAnnouncementBySlug(slug);
  if (!announcement || announcement.kind !== "event" || !announcement.meta) {
    notFound();
  }

  return <EventDetail announcement={announcement} />;
}
