import Image from "next/image";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { films } from "@/content/cinema";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { drawings } from "@/content/drawings";
import { site } from "@/content/site";
import { seedFrom } from "@/lib/unfurl";
import { UnfurlDrawing } from "@/components/drawings/UnfurlDrawing";
import s from "./DisciplineTiles.module.css";

const still = films.find((f) => f.title === "Uñas Largas")!;
const sheet = drawings[3];

/** The flight path from Mexico City to Madrid, in the 400 × 250 box of the About preview. */
const ROUTE = "M70 170 C 150 40, 270 40, 330 150";

type Tile = { href: string; name: string; deck: string; facts: string; preview: ReactNode };

const [from, to] = site.cities;

const tiles: Tile[] = [
  {
    href: "/cinema",
    name: "Cinema",
    deck: "Three shorts written and directed, a feature screenplay, and work on set as producer, electrician and videographer.",
    facts: `${films.length} productions`,
    preview: (
      <div className={s.cinema}>
        <Image src={still.src} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" className={s.cinemaImg} />
        <span className={s.barTop} />
        <span className={s.barBottom} />
      </div>
    ),
  },
  {
    href: "/photography",
    name: "Photography",
    deck: "Film and digital, kept apart. Click any photograph and it lifts off the page.",
    facts: `${photoAnalog.length} analog, ${photoDigital.length} digital`,
    preview: (
      <div className={s.photo}>
        <Image src={photoAnalog[3].src} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" className={s.photoA} />
        <Image src={photoDigital[2].src} alt="" fill sizes="(min-width: 900px) 45vw, 92vw" className={s.photoB} />
      </div>
    ),
  },
  {
    href: "/drawings",
    name: "Drawings",
    deck: "Oils, charcoal and watercolour from the sketchbook. Every sheet arrives crumpled and opens up.",
    facts: `${drawings.length} sheets`,
    preview: (
      <div className={s.drawings}>
        {/* the same crumpled ball and unfurl as on the Drawings page (same seed, so the same crumple) */}
        <div className={s.sheetWrap}>
          <UnfurlDrawing
            src={sheet.src}
            alt=""
            width={sheet.width}
            height={sheet.height}
            seed={seedFrom(sheet.src)}
            sizes="(min-width: 900px) 28vw, 58vw"
          />
        </div>
      </div>
    ),
  },
  {
    href: "/about",
    name: "About",
    deck: "From Mexico City to Madrid, from the budget sheet to the director’s chair. CV and contact.",
    facts: `${from.short} to ${to.short}`,
    preview: (
      <svg viewBox="0 0 400 250" className={s.route} aria-hidden>
        <path d={ROUTE} pathLength="1" className={s.arc} />
        <circle cx="70" cy="170" r="2.5" className={s.city} />
        <circle cx="330" cy="150" r="2.5" className={s.city} />
        <circle r="4" className={s.traveller} style={{ offsetPath: `path("${ROUTE}")` }} />
        <text x="70" y="196" textAnchor="middle" className={s.label}>
          {from.name}
        </text>
        <text x="330" y="176" textAnchor="middle" className={s.label}>
          {to.name}
        </text>
      </svg>
    ),
  },
];

export function DisciplineTiles() {
  return (
    <section aria-labelledby="sections-title" className="frame">
      <h2 id="sections-title" className="sr-only">
        Sections
      </h2>
      <ul className={s.grid}>
        {tiles.map((t, i) => (
          <li key={t.href} data-reveal style={{ ["--i" as string]: i % 2 }}>
            <Link href={t.href} className={s.tile} transitionTypes={["nav-forward"]}>
              <div className={s.preview} aria-hidden>
                {t.preview}
              </div>
              <div className={s.text}>
                <ViewTransition name={`title-${t.name.toLowerCase()}`} share="morph" default="none">
                  <h3 className={s.headline}>{t.name}</h3>
                </ViewTransition>
                <p className="kicker">{t.facts}</p>
                <p className={s.deck}>{t.deck}</p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
