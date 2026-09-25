"use client";

import { useRef, useState } from "react";
import { Camera } from "lucide-react";
import Avatar from "@/components/ui/Avatar";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/lib/store";

export default function ProfilePhoto() {
  const { user, updateAvatar, resetAvatar } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return null;

  async function run(action: () => Promise<{ error: string | null }>) {
    setBusy(true);
    setError(null);
    const { error } = await action();
    setBusy(false);
    if (error) setError(error);
  }

  const canReset = user.avatarCustom && !!user.googleAvatarUrl;

  return (
    <div className="flex items-center gap-4">
      <div className="relative shrink-0">
        <Avatar
          name={user.name}
          src={user.avatarUrl}
          className="h-16 w-16 bg-brick font-display text-xl text-cream"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          aria-label="Change profile photo"
          className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-cream bg-ink text-cream transition-transform hover:scale-110 disabled:opacity-60"
        >
          {busy ? <Spinner className="h-4 w-4 text-cream" /> : <Camera className="h-3.5 w-3.5" />}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="sr-only"
          onChange={(e) => {
            const file = e.target.files?.[0];
            // Reset so choosing the same file again still fires onChange.
            e.target.value = "";
            if (file) run(() => updateAvatar(file));
          }}
        />
      </div>

      <div className="min-w-0">
        <p className="font-display text-2xl leading-none tracking-wide text-ink">
          {user.name}
        </p>
        <p className="mt-1 truncate text-sm text-ink/50">{user.email}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="text-brick underline underline-offset-2 disabled:opacity-50"
          >
            Change photo
          </button>
          {canReset && (
            <button
              type="button"
              onClick={() => run(resetAvatar)}
              disabled={busy}
              className="text-ink/50 underline underline-offset-2 disabled:opacity-50"
            >
              Use Google photo
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="mt-1 text-xs text-brick">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
