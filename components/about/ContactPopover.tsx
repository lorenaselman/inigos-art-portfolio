"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { site } from "@/content/site";
import { gmailHref, mailHref } from "@/components/EmailLink";

/** "Contact" button with a small popover of profiles. Scales in from the button, closes on Esc or outside click. */
export function ContactPopover({ tone = "default", side = "top" }: { tone?: "default" | "inverse"; side?: "top" | "bottom" }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const id = useId();
  const wrap = useRef<HTMLDivElement>(null);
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

  const links = [
    { href: site.social.instagram, label: "Instagram", note: "Photographs and behind the scenes" },
    { href: site.social.linkedin, label: "LinkedIn", note: "Production work and CV" },
    { href: mailHref, label: "Mail", note: `${site.email} · Apple Mail` },
    { href: gmailHref, label: "Gmail", note: `${site.email} · in the browser` },
  ];

  return (
    <div ref={wrap} className="relative inline-block">
      <button
        ref={btn}
        type="button"
        className={tone === "inverse" ? "btn bg-inverse-ink text-inverse-bg" : "btn"}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
      >
        Contact <span aria-hidden>{open ? "−" : "+"}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            role="menu"
            aria-label="Contact"
            className={`absolute left-0 z-50 w-[min(320px,86vw)] bg-surface text-ink p-2 shadow-[0_18px_40px_-12px_rgb(var(--shadow-rgb)/0.45)] ${
              side === "top" ? "bottom-[calc(100%+10px)]" : "top-[calc(100%+10px)]"
            }`}
            style={{ transformOrigin: side === "top" ? "16px calc(100% + 10px)" : "16px -10px" }}
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.97, transition: { duration: 0.12 } }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
          >
            {links.map((l) => (
              <a
                key={l.label}
                role="menuitem"
                href={l.href}
                target={l.href.startsWith("http") ? "_blank" : undefined}
                rel={l.href.startsWith("http") ? "noopener" : undefined}
                className="pressable flex items-baseline justify-between gap-3 px-3 py-3 hover:bg-bg focus-visible:bg-bg"
                onClick={() => setOpen(false)}
              >
                <span className="text-[18px]">{l.label}</span>
                <span className="caption truncate">{l.note}</span>
              </a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
