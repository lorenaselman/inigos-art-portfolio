"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { site } from "@/content/site";

/** Opens the system mail app (Apple Mail on a Mac or iPhone). */
export const mailHref = `mailto:${site.email}`;
/** Gmail's compose window in the browser, for visitors who write from Gmail rather than a mail app. */
export const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(site.email)}`;

/**
 * The email address as a button: one click opens a small menu to write from Apple Mail or from Gmail.
 * Closes on choice, Esc or an outside click.
 */
export function EmailLink({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const id = useId();
  const wrap = useRef<HTMLSpanElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options = [
    { href: mailHref, label: "Mail", note: "Apple Mail app" },
    { href: gmailHref, label: "Gmail", note: "In the browser" },
  ];

  return (
    <span ref={wrap} className="relative inline-block">
      <button
        ref={btn}
        type="button"
        className={`${className ?? ""} cursor-pointer`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        {site.email}
      </button>
      <AnimatePresence>
        {open && (
          <motion.span
            id={id}
            role="menu"
            aria-label={`Write to ${site.email}`}
            className="absolute left-0 top-[calc(100%+10px)] z-50 block w-[min(280px,86vw)] bg-surface p-2 text-ink shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)]"
            style={{ transformOrigin: "16px -10px" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            {options.map((o) => (
              <a
                key={o.label}
                role="menuitem"
                href={o.href}
                target={o.href.startsWith("http") ? "_blank" : undefined}
                rel={o.href.startsWith("http") ? "noopener" : undefined}
                className="pressable flex items-baseline justify-between gap-3 px-3 py-3 no-underline hover:bg-bg focus-visible:bg-bg"
                onClick={() => setOpen(false)}
              >
                <span className="text-[18px]">{o.label}</span>
                <span className="caption">{o.note}</span>
              </a>
            ))}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}
