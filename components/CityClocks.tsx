"use client";

import { useSyncExternalStore } from "react";
import { site } from "@/content/site";

function subscribe(cb: () => void) {
  const id = window.setInterval(cb, 15_000);
  return () => window.clearInterval(id);
}

const fmt = new Map<string, Intl.DateTimeFormat>();
function timeIn(tz: string) {
  let f = fmt.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });
    fmt.set(tz, f);
  }
  return f.format(new Date());
}

/** "HH:MM|HH:MM" for the two cities; a string, so it is stable between ticks. */
function snapshot() {
  return site.cities.map((c) => timeIn(c.timeZone)).join("|");
}

/** Live local time in Ciudad de México and Madrid. Renders dashes on the server. */
export function useCityTimes(): string[] | null {
  const s = useSyncExternalStore(subscribe, snapshot, () => null);
  return s ? s.split("|") : null;
}

export function CityClocks({ long = false, className = "" }: { long?: boolean; className?: string }) {
  const times = useCityTimes();
  return (
    <p className={`kicker tabular-nums ${className}`} suppressHydrationWarning>
      {site.cities.map((c, i) => (
        <span key={c.short} className="whitespace-nowrap">
          {i > 0 && <span className="mx-2 text-accent" aria-hidden>·</span>}
          {long ? c.name : c.short} <span className="text-ink">{times ? times[i] : "--:--"}</span>
        </span>
      ))}
    </p>
  );
}
