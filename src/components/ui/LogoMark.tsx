import Image from "next/image";
import { clsx } from "clsx";

type LogoMarkProps = {
  className?: string;
  /** which pre-tinted variant of the mark to render */
  color?: "cream" | "brick" | "ink";
};

const srcMap = {
  cream: "/brand/logo-cream.png",
  brick: "/brand/logo-brick.png",
  ink: "/brand/logo-ink.png",
};

/** The V + sunburst medallion, as a standalone square mark. */
export default function LogoMark({ className, color = "cream" }: LogoMarkProps) {
  return (
    <div className={clsx("relative aspect-square", className)}>
      <Image
        src={srcMap[color]}
        alt="Verve"
        fill
        className="object-contain"
      />
    </div>
  );
}
