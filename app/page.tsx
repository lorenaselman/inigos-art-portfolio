import Link from "next/link";
import { ViewTransition } from "react";
import { Masthead } from "@/components/home/Masthead";
import { Collage } from "@/components/home/Collage";
import { DisciplineTiles } from "@/components/home/DisciplineTiles";
import { Marquee } from "@/components/Marquee";
import { RevealObserver } from "@/components/Reveal";
import { films, screenplay } from "@/content/cinema";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { drawings } from "@/content/drawings";

const inside = [
  { href: "/cinema", name: "Cinema", line: `${films.length} productions, one screenplay` },
  { href: "/photography", name: "Photography", line: `${photoAnalog.length + photoDigital.length} photographs` },
  { href: "/drawings", name: "Drawings", line: `${drawings.length} sheets` },
  { href: "/about", name: "About", line: "CV and contact" },
];

export default function Home() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main">
        <Masthead />

        {/* The work on the table, and the front-page column beside it */}
        <section aria-labelledby="lead-title" className="frame mt-16 md:mt-24">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-0">
            <div className="lg:col-span-8 lg:pr-[calc(var(--gutter)*1.5)]">
              <Collage />
            </div>

            <article className="lg:col-span-4 lg:pl-[calc(var(--gutter)*0.5)]" data-reveal>
              <h2 id="lead-title" className="t-section-title t-section-title--s">
                Between the call sheet and the camera
              </h2>
              <p className="mt-6 text-[17px] leading-[1.6]">
                Born in Mexico City and working in Madrid, Iñigo Marcos trained in audiovisual production at TAI and produced
                two of the four films of the Santaolalla project <em>Imagen Sonora</em> with the Madrid Film Office. He wrote
                and directed three shorts and a feature screenplay, <em>{screenplay.title}</em>.
              </p>
              <p className="mt-4 text-[17px] leading-[1.6] text-muted">
                Between shoots he carries a film camera and a sketchbook.{" "}
                <Link href="/about" className="t-link" transitionTypes={["nav-forward"]}>
                  More about him
                </Link>
              </p>

              <ul className="mt-12 space-y-3">
                {inside.map((x) => (
                  <li key={x.href}>
                    <Link href={x.href} transitionTypes={["nav-forward"]} className="group flex items-baseline justify-between gap-4">
                      <span className="text-[17px] link-underline">{x.name}</span>
                      <span className="caption text-right">{x.line}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        <div className="mt-28 md:mt-40">
          <Marquee
            words={["Ciudad de México", "Madrid", "Cinema", "Photography", "Drawings"]}
            className="py-2 font-[family-name:var(--font-subtitle)] text-[clamp(44px,7vw,116px)] leading-[1.1] tracking-[-0.02em]"
          />
        </div>

        <div className="mt-28 md:mt-40">
          <DisciplineTiles />
        </div>
        <RevealObserver />
      </main>
    </ViewTransition>
  );
}
