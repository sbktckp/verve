"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { clsx } from "clsx";
import { X } from "lucide-react";
import { CHRISTMAS } from "@/lib/festive";
import { GIFTS, findGift, useFoundGifts, type GiftId } from "@/lib/festiveStore";
import { confetti, confettiFrom } from "@/lib/confetti";
import GiftBox from "./GiftBox";

/**
 * One present from the site-wide gift hunt, tucked somewhere on a page.
 * Tap it to unwrap: confetti, a note, and a hint to where the next one is.
 * Once found it stays gone for this visitor.
 */
export default function HiddenGift({ id, className }: { id: GiftId; className?: string }) {
  const found = useFoundGifts();
  const [mounted, setMounted] = useState(false);
  const [opening, setOpening] = useState(false);
  const [note, setNote] = useState<{ total: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const gift = GIFTS.find((g) => g.id === id)!;

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!CHRISTMAS || !mounted) return null;
  const already = found.includes(id);

  function close() {
    setNote(null);
    setOpening(false);
  }

  function unwrap() {
    if (opening) return;
    setOpening(true);
    confettiFrom(btn.current, { count: 70, spread: 220 });
    setTimeout(() => {
      const total = findGift(id);
      setNote({ total });
      if (total === GIFTS.length) {
        setTimeout(() => confetti({ count: 160, spread: 420 }), 250);
      }
    }, 650);
  }

  return (
    <>
      {!already || opening ? (
        <button
          ref={btn}
          type="button"
          onClick={unwrap}
          aria-label="A hidden gift! Tap to unwrap"
          title="A hidden gift! Tap to unwrap"
          className={clsx(
            "group z-20 h-12 w-12 drop-shadow-[0_6px_8px_rgb(0_0_0/0.3)] transition-transform hover:scale-110 active:scale-95",
            !opening && "gift-wobble",
            className
          )}
        >
          <GiftBox open={opening} className="h-full w-full" />
        </button>
      ) : null}

      {note &&
        createPortal(
          <AnimatePresence>
            <motion.div
              key="gift-note"
              role="dialog"
              aria-modal="true"
              aria-label="Gift unwrapped"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] flex items-end justify-center bg-ink/50 p-4 backdrop-blur-sm sm:items-center"
              onClick={close}
            >
              <motion.div
                initial={{ y: 40, scale: 0.9, rotate: -2 }}
                animate={{ y: 0, scale: 1, rotate: 0 }}
                transition={{ type: "spring", bounce: 0.45, duration: 0.6 }}
                onClick={(e) => e.stopPropagation()}
                className="candy-border relative w-full max-w-sm overflow-hidden rounded-3xl bg-cream p-6 text-center shadow-2xl"
              >
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close"
                  className="absolute right-3 top-3 z-10 rounded-full p-2 text-ink/50 hover:bg-ink/5"
                >
                  <X className="h-4 w-4" />
                </button>
                <GiftBox open className="mx-auto h-20 w-20" />
                <p className="mt-2 text-[11px] font-extrabold uppercase tracking-[0.25em] text-xmas">
                  Gift {note.total} of {GIFTS.length} found
                </p>
                <p className="mt-2 font-display text-2xl leading-tight text-ink">
                  {note.total === GIFTS.length ? "You found every gift! 🎄" : gift.note}
                </p>
                {note.total === GIFTS.length ? (
                  <p className="mt-2 text-sm text-ink/65">
                    You explored the whole site. Merry Christmas from the Verve crew.
                    Now come run it off with us.
                  </p>
                ) : (
                  <p className="mt-2 text-sm text-ink/65">Hint: {gift.hint}</p>
                )}
                <div className="mt-4 flex justify-center gap-1.5">
                  {GIFTS.map((g, i) => (
                    <span
                      key={g.id}
                      className={clsx(
                        "h-2.5 w-2.5 rounded-full",
                        i < note.total ? "bg-xmas" : "bg-ink/15"
                      )}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={close}
                  className="btn-fx mt-5 w-full rounded-full bg-xmas py-3 text-sm font-extrabold uppercase tracking-wide text-cream"
                >
                  {note.total === GIFTS.length ? "Merry Runmas!" : "Keep hunting"}
                </button>
              </motion.div>
            </motion.div>
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
