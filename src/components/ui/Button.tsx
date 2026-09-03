import { clsx } from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "brick" | "cream" | "outline-cream" | "outline-brick" | "ghost-ink";
type Size = "md" | "lg";

const variantClasses: Record<Variant, string> = {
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
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-wide uppercase text-xs sm:text-sm transition-colors duration-150 select-none whitespace-nowrap",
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
