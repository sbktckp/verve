import { clsx } from "clsx";
import Sunburst from "./Sunburst";

type LogoMarkProps = {
  className?: string;
  /** color of the mark itself; the wrapper's background is set by the caller */
  color?: "cream" | "brick" | "ink";
};

const colorMap = {
  cream: "text-cream",
  brick: "text-brick",
  ink: "text-ink",
};

/** The V + sunburst medallion, as a standalone square mark. */
export default function LogoMark({ className, color = "cream" }: LogoMarkProps) {
  return (
    <div className={clsx("relative aspect-square", colorMap[color], className)}>
      <Sunburst
        className="absolute inset-x-0 bottom-0 h-[68%] w-full"
        spikes={16}
        hollow
      />
      <svg
        viewBox="0 0 100 60"
        className="absolute inset-x-0 top-0 h-[56%] w-full"
        fill="currentColor"
      >
        <path d="M18 4 H34 L50 42 L66 4 H82 L58 56 H42 Z" />
      </svg>
    </div>
  );
}
