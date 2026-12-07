/** Two holly leaves and three berries. Decorative only. */
export default function HollySprig({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 24" className={className} aria-hidden="true">
      <path
        d="M19 13 C 14 6, 7 4, 2 6 C 5 7, 5 9, 3 11 C 6 11, 7 13, 6 15 C 10 13, 14 14, 19 13 Z"
        fill="#1f5c3a"
      />
      <path d="M19 13 C 13 10, 8 9, 3 9" stroke="#123322" strokeWidth="0.8" fill="none" />
      <path
        d="M21 13 C 26 6, 33 4, 38 6 C 35 7, 35 9, 37 11 C 34 11, 33 13, 34 15 C 30 13, 26 14, 21 13 Z"
        fill="#2f8f4e"
      />
      <path d="M21 13 C 27 10, 32 9, 37 9" stroke="#1f5c3a" strokeWidth="0.8" fill="none" />
      <circle cx="17" cy="15.5" r="3.2" fill="#c8102e" />
      <circle cx="23" cy="15.5" r="3.2" fill="#e23b3b" />
      <circle cx="20" cy="19.5" r="3.2" fill="#c8102e" />
      <circle cx="16.2" cy="14.6" r="0.9" fill="#fff" opacity="0.7" />
      <circle cx="22.2" cy="14.6" r="0.9" fill="#fff" opacity="0.7" />
      <circle cx="19.2" cy="18.6" r="0.9" fill="#fff" opacity="0.7" />
    </svg>
  );
}
