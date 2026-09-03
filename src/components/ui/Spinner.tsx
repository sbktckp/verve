import { clsx } from "clsx";
import Sunburst from "./Sunburst";

export default function Spinner({ className }: { className?: string }) {
  return (
    <Sunburst
      spin
      spikes={10}
      className={clsx("h-6 w-6 text-brick", className)}
    />
  );
}
