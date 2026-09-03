"use client";

import { useState } from "react";
import { Activity, Loader2 } from "lucide-react";
import Button from "@/components/ui/Button";

export default function StravaConnectCard({
  onConnect,
}: {
  onConnect: () => void;
}) {
  const [connecting, setConnecting] = useState(false);

  function connect() {
    setConnecting(true);
    // Demo only — a real flow redirects to Strava's OAuth authorize URL,
    // then exchanges the code server-side and stores tokens in
    // `strava_connections`.
    setTimeout(() => {
      setConnecting(false);
      onConnect();
    }, 1100);
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-ink/15 px-6 py-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fc4c02]/10 text-[#fc4c02]">
        <Activity className="h-6 w-6" />
      </div>
      <div>
        <p className="font-semibold text-ink">Connect Strava</p>
        <p className="mt-1 max-w-xs text-sm text-ink/50">
          Link your Strava account to pull in your run stats and unlock AI
          insights.
        </p>
      </div>
      <Button onClick={connect} variant="brick" size="md" disabled={connecting}>
        {connecting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Connecting…
          </>
        ) : (
          "Connect with Strava"
        )}
      </Button>
    </div>
  );
}
