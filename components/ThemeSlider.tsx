"use client";

import { useCallback, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { themeConfig } from "@/lib/motion";
import styles from "./ThemeSlider.module.css";

type Theme = "light" | "dark";

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
const getTheme = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

export function useTheme(): Theme | null {
  return useSyncExternalStore(subscribe, getTheme, () => null);
}

/**
 * Sets the theme. The change itself always happens (and is stored) right away;
 * the cross-fade is decoration on top, so a skipped or throttled view transition
 * can never leave the switch stuck.
 */
function setTheme(next: Theme) {
  const root = document.documentElement;
  if (getTheme() === next) return;
  const apply = () => {
    root.dataset.theme = next;
    root.style.colorScheme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduce && typeof document.startViewTransition === "function") {
    root.classList.add("theme-vt");
    try {
      const t = document.startViewTransition(apply);
      t.finished.finally(() => root.classList.remove("theme-vt"));
    } catch {
      apply();
    }
    // failsafe: if the browser never runs the transition callback, apply anyway
    window.setTimeout(() => {
      if (getTheme() !== next) apply();
      root.classList.remove("theme-vt");
    }, themeConfig.fadeDuration + 300);
    return;
  }
  if (!reduce) {
    root.classList.add("theme-fade");
    window.setTimeout(() => root.classList.remove("theme-fade"), themeConfig.fadeDuration + 50);
  }
  apply();
}

const TRAVEL = 22; // px the knob travels between Bright and Dark

/**
 * Bright ↔ Dark slider. Drag the knob, tap either word, tap the track, or use
 * Space / ← / →. role="switch" with aria-checked (checked = dark).
 */
export function ThemeSlider() {
  const theme = useTheme();
  const isDark = theme === "dark";
  const knob = useRef<HTMLSpanElement>(null);
  const drag = useRef<{ id: number; x0: number; start: number; moved: boolean; pos: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    drag.current = { id: e.pointerId, x0: e.clientX, start: isDark ? TRAVEL : 0, moved: false, pos: isDark ? TRAVEL : 0 };
  };
  const onPointerMove = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    if (!d.moved && Math.abs(dx) < 3) return;
    if (!d.moved) {
      d.moved = true;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {}
      setDragging(true);
    }
    d.pos = Math.max(0, Math.min(TRAVEL, d.start + dx));
    if (knob.current) knob.current.style.transform = `translateX(${d.pos}px)`;
  };
  const endDrag = (e: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    if (d.moved) {
      if (knob.current) knob.current.style.transform = "";
      setDragging(false);
      setTheme(d.pos > TRAVEL / 2 ? "dark" : "light");
    }
  };

  const onClick = useCallback(
    (e: MouseEvent<HTMLButtonElement>) => {
      const d = drag.current;
      drag.current = null;
      if (d?.moved) return; // the drag already decided
      const pick = (e.target as HTMLElement).closest<HTMLElement>("[data-pick]")?.dataset.pick as Theme | undefined;
      setTheme(pick ?? (getTheme() === "dark" ? "light" : "dark"));
    },
    [],
  );

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      setTheme("dark");
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      setTheme("light");
    }
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label="Dark mode"
      className={styles.slider}
      data-state={theme ?? "unknown"}
      data-dragging={dragging || undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClick={onClick}
      onKeyDown={onKeyDown}
      suppressHydrationWarning
    >
      <span className={styles.word} data-pick="light" data-on={!isDark || undefined} aria-hidden>
        Bright
      </span>
      <span className={styles.track} aria-hidden>
        <span ref={knob} className={styles.knob} />
      </span>
      <span className={styles.word} data-pick="dark" data-on={isDark || undefined} aria-hidden>
        Dark
      </span>
    </button>
  );
}
