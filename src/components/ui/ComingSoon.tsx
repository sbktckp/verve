import Sunburst from "./Sunburst";

export default function ComingSoon({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-ink/15 px-6 py-20 text-center">
      <Sunburst spin spikes={14} className="h-12 w-12 text-brick/40" />
      <div>
        <p className="font-display text-2xl tracking-wide text-ink">{title}</p>
        <p className="mt-1 max-w-xs text-sm text-ink/50">{description}</p>
      </div>
    </div>
  );
}
