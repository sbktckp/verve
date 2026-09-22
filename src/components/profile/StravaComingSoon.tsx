import { Activity } from "lucide-react";

export default function StravaComingSoon() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fc4c02]/10 text-[#fc4c02]">
        <Activity className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold text-ink">Strava integration: coming soon, hold tight</p>
        <p className="mt-1 max-w-sm text-sm text-ink/50">
          Automatic Strava sync isn&apos;t live yet. Until then, upload a
          screenshot of your Strava stats below and the Verve team will
          verify it and add it to your profile.
        </p>
      </div>
    </div>
  );
}
