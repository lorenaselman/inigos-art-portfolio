"use client";

import { site } from "@/content/site";
import { useCityTimes } from "@/components/CityClocks";
import s from "./Masthead.module.css";

/**
 * The name set like a couture label (Phantom Thread "Atelier"): IÑIGO in bold capitals, Marcos in a large italic,
 * LLAMAS thin and tracked, the three lines staggered left, centre, right.
 */
export function Masthead() {
  const times = useCityTimes();
  const [from, to] = site.cities;
  const [first, last, second] = site.fullName.split(" ");

  return (
    <section aria-labelledby="masthead" className="pt-6 md:pt-10">
      <h1 id="masthead" aria-label={site.fullName} className={`frame t-display ${s.name}`}>
        <span aria-hidden className={s.first}>
          {first}
        </span>
        <em aria-hidden className={s.last}>
          {last}
        </em>
        <span aria-hidden className={`t-thin ${s.second}`}>
          {second}
        </span>
      </h1>

      {/* what he does, and the two cities he lives between with their local time */}
      <div className="frame mt-10 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 md:mt-14">
        <p className="t-subtitle">
          Filmmaker <em>and</em> photographer
          <br />
          <em>from</em> {from.name} <em>to</em> {to.name}
        </p>
        <dl className="flex gap-10" suppressHydrationWarning>
          {[from, to].map((c, i) => (
            <div key={c.short}>
              <dt className="kicker">{c.name}</dt>
              <dd className="text-[17px] tabular-nums">{times ? times[i] : "--:--"}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
