/**
 * A wrapped present. `open` lifts the lid off (used for unwrap moments).
 * Colours default to Christmas red with a gold ribbon.
 */
export default function GiftBox({
  className,
  open = false,
  box = "#c8102e",
  ribbon = "#e0b14a",
}: {
  className?: string;
  open?: boolean;
  box?: string;
  ribbon?: string;
}) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" overflow="visible">
      {/* box */}
      <rect x="10" y="28" width="44" height="30" rx="3" fill={box} />
      <rect x="10" y="28" width="44" height="6" fill="#000" opacity="0.12" />
      <rect x="29" y="28" width="6" height="30" fill={ribbon} />
      {/* lid + bow, lifted when open */}
      <g
        style={{
          transition: "transform 0.6s cubic-bezier(0.2, 1.4, 0.4, 1)",
          transform: open ? "translate(10px, -22px) rotate(24deg)" : "none",
          transformOrigin: "54px 28px",
        }}
      >
        <rect x="7" y="20" width="50" height="10" rx="2.5" fill={box} />
        <rect x="7" y="20" width="50" height="10" rx="2.5" fill="#fff" opacity="0.12" />
        <rect x="29" y="20" width="6" height="10" fill={ribbon} />
        <path d="M32 20 C 24 8, 14 12, 20 19 Z" fill={ribbon} />
        <path d="M32 20 C 40 8, 50 12, 44 19 Z" fill={ribbon} />
        <path d="M32 20 C 26 13, 20 14, 22 18" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="1" />
        <path d="M32 20 C 38 13, 44 14, 42 18" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="1" />
        <circle cx="32" cy="20" r="3.4" fill={ribbon} />
      </g>
      {/* sparkle when open */}
      {open && (
        <g fill="#f3d27a">
          <path d="M32 6 l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5z" />
          <circle cx="18" cy="12" r="1.6" />
          <circle cx="47" cy="9" r="1.3" />
        </g>
      )}
    </svg>
  );
}
