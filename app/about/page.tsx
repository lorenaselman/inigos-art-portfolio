import type { Metadata } from "next";
import { ViewTransition } from "react";
import { PageHeader } from "@/components/PageHeader";
import { ContactPopover } from "@/components/about/ContactPopover";
import { RevealObserver } from "@/components/Reveal";
import { aspiration, education, experience, interests, languages, programs, skills, university, type CvEntry } from "@/content/cv";
import Image from "next/image";
import { site } from "@/content/site";
import { films } from "@/content/cinema";
import type { Film } from "@/content/types";

export const metadata: Metadata = {
  title: "About",
  description: "Iñigo Marcos: producer and director in Madrid. CV, education and contact.",
};

function Timeline({ id, title, entries, still }: { id: string; title: string; entries: CvEntry[]; still?: Film }) {
  return (
    <section aria-labelledby={id} className="grid gap-6 md:grid-cols-12 md:gap-0">
      <div className="md:col-span-4 md:pr-[var(--gutter)]">
        <h2 id={id} className="t-section-title t-section-title--s">
          {title}
        </h2>
        {still && (
          <figure className="mt-6 hidden md:block" data-reveal>
            <div className="relative aspect-[2.39/1] overflow-hidden bg-surface">
              <Image src={still.src} alt={still.alt} fill sizes="28vw" className="object-cover" />
            </div>
            <figcaption className="caption mt-2">
              {still.title} · {still.role} · {still.year}
            </figcaption>
          </figure>
        )}
      </div>
      <ol className="md:col-span-8">
        {entries.map((e, i) => (
          <li
            key={e.title}
            className="grid grid-cols-[88px_1fr] gap-4 pb-10 last:pb-0 sm:grid-cols-[140px_1fr] sm:gap-6"
            data-reveal
            style={{ ["--i" as string]: i }}
          >
            <p className="pt-1 text-[14px] leading-snug tabular-nums text-muted">{e.when}</p>
            <div>
              <h3 className="text-[21px] leading-snug">{e.title}</h3>
              <p className="caption mt-1">
                {e.org} · {e.place}
              </p>
              {e.points.length > 0 && (
                <ul className="mt-3 space-y-1 text-[16px] leading-[1.55] text-muted">
                  {e.points.map((p) => (
                    <li key={p} className="pl-4 relative before:absolute before:left-0 before:top-[0.72em] before:size-1 before:rounded-full before:bg-muted">
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default function AboutPage() {
  const facts = [
    { k: "From", v: site.cities[0].name },
    { k: "Based in", v: site.city },
    { k: "Now", v: `${experience[0].title}, ${experience[0].org}` },
    { k: "Studied", v: "BA Audiovisual Production, TAI" },
    { k: "Languages", v: languages.map((l) => `${l.name} (${l.level.toLowerCase()})`).join(", ") },
  ];

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main">
        <PageHeader
          name="About"
          lead="about"
          word="Iñigo"
          kicker={
            <>
              {site.fullName} <em>in</em> {site.city}
            </>
          }
          deck="Producer and director, trained at TAI in Madrid, working between the production office and the set."
          aside={
            <div className="flex flex-wrap gap-3">
              <a href={site.cvPdf} download className="btn">
                Download CV (PDF) <span aria-hidden>↓</span>
              </a>
              <ContactPopover side="bottom" />
            </div>
          }
        />

        {/* Aspiration: side facts + wide paragraph */}
        <section aria-labelledby="aim-title" className="frame mt-16 md:mt-24">
          <div className="grid gap-10 md:grid-cols-12 md:gap-0">
            <dl className="grid grid-cols-2 gap-5 md:col-span-4 md:grid-cols-1 md:pr-[var(--gutter)]">
              {facts.map((f) => (
                <div key={f.k}>
                  <dt className="caption">{f.k}</dt>
                  <dd className="mt-0.5 text-[17px] leading-snug">{f.v}</dd>
                </div>
              ))}
            </dl>
            <div className="md:col-span-8">
              <h2 id="aim-title" className="kicker">
                What I am working towards
              </h2>
              {/* DRAFT for Iñigo to edit: content/cv.ts → aspiration */}
              {aspiration.paragraphs.map((p, i) => (
                <p
                  key={i}
                  className={`${i === 0 ? "dropcap mt-4" : "mt-5"} text-[17px] leading-[1.6] max-w-[64ch]`}
                  data-reveal
                >
                  {p}
                </p>
              ))}
            </div>
          </div>
        </section>

        <div className="frame mt-24 md:mt-36">
          <div className="space-y-20 md:space-y-28">
            <Timeline id="cv-experience" title="Experience" entries={experience} still={films.find((f) => f.title === "Imagen Sonora")} />
            <Timeline id="cv-university" title="University projects and thesis" entries={university} still={films.find((f) => f.title === "Respira")} />
            <Timeline id="cv-education" title="Education" entries={education} still={films.find((f) => f.title === "Periquete")} />
          </div>
        </div>

        {/* Programs, skills, languages, interests as four newspaper columns */}
        <section aria-labelledby="cv-more" className="frame mt-24 md:mt-36">
          <p className="t-credit">Programs · skills · languages · interests</p>
          <h2 id="cv-more" className="t-section-title t-section-title--s mt-3">
            Tools, skills and the rest
          </h2>
          <div className="grid gap-x-[calc(var(--gutter)*1.5)] gap-y-12 pt-10 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "Programs", items: programs },
              { t: "Skills", items: skills },
              { t: "Languages", items: languages.map((l) => `${l.name}: ${l.level}`) },
              { t: "Interests", items: interests },
            ].map((c) => (
              <div key={c.t}>
                <h3 className="kicker">{c.t}</h3>
                <ul className="mt-4 space-y-2 text-[17px] leading-snug">
                  {c.items.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Contact: the email as display type, inverse colours */}
        <section aria-labelledby="contact-title" className="mt-28 bg-surface md:mt-40">
          <div className="frame flex min-h-[56svh] flex-col justify-between gap-12 py-14 md:py-20">
            <div className="flex flex-wrap items-start justify-between gap-6">
              <h2 id="contact-title" className="max-w-[34ch] text-[clamp(22px,1.8vw,28px)] leading-snug">
                Writing about a production, a script or a shoot? Get in touch.
              </h2>
              <div className="flex flex-wrap gap-3">
                <ContactPopover />
                <a href={site.cvPdf} download className="btn btn-ghost">
                  Download CV (PDF)
                </a>
              </div>
            </div>
            <a
              href={`mailto:${site.email}`}
              className="group block font-serif leading-[0.95] tracking-[-0.03em] text-[clamp(38px,7.6vw,136px)] break-words"
            >
              <span className="link-underline">
                {site.email.split("@")[0]}
                <wbr />@{site.email.split("@")[1]}
              </span>
            </a>
          </div>
        </section>
        <RevealObserver />
      </main>
    </ViewTransition>
  );
}
