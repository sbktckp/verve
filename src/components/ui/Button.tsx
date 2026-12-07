import { clsx } from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";
import { CHRISTMAS } from "@/lib/festive";

type Variant = "brick" | "cream" | "outline-cream" | "outline-brick" | "ghost-ink";
type Size = "md" | "lg";

const variantClasses: Record<Variant, string> = CHRISTMAS
  ? {
      // festive: deeper Christmas red with a candy-gloss highlight on top
      brick:
        "bg-xmas text-cream hover:bg-xmas-dark active:bg-xmas-dark shadow-[inset_0_2px_0_rgb(255_255_255/0.28),inset_0_-3px_0_rgb(0_0_0/0.18)]",
      cream:
        "bg-cream text-ink hover:bg-cream-dim active:bg-cream-dim shadow-[inset_0_-3px_0_rgb(0_0_0/0.08)]",
      "outline-cream":
        "bg-transparent text-cream border-2 border-cream hover:bg-cream hover:text-ink",
      "outline-brick":
        "bg-transparent text-xmas border-2 border-xmas hover:bg-xmas hover:text-cream",
      "ghost-ink": "bg-transparent text-ink hover:bg-ink/5",
    }
  : {
      brick:
        "bg-brick text-cream hover:bg-brick-dark active:bg-brick-dark",
      cream:
        "bg-cream text-ink hover:bg-cream-dim active:bg-cream-dim",
      "outline-cream":
        "bg-transparent text-cream border-2 border-cream hover:bg-cream hover:text-ink",
      "outline-brick":
        "bg-transparent text-brick border-2 border-brick hover:bg-brick hover:text-cream",
      "ghost-ink": "bg-transparent text-ink hover:bg-ink/5",
    };

const sizeClasses: Record<Size, string> = {
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-7 text-base",
};

type CommonProps = {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  className?: string;
};

type ButtonAsButton = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = CommonProps & {
  href: string;
};

export default function Button(props: ButtonAsButton | ButtonAsLink) {
  const { children, variant = "brick", size = "md", className } = props;
  const classes = clsx(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide uppercase text-xs sm:text-sm btn-fx select-none whitespace-nowrap",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brick",
    "disabled:opacity-40 disabled:pointer-events-none",
    variantClasses[variant],
    sizeClasses[size],
    className
  );

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const {
    children: _children,
    variant: _variant,
    size: _size,
    className: _className,
    href: _href,
    ...buttonProps
  } = props as ButtonAsButton;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
