import type { Metadata } from "next";
import { ViewTransition } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Screenplay } from "@/components/cinema/Screenplay";
import { Filmstrip } from "@/components/cinema/Filmstrip";
import { RevealObserver } from "@/components/Reveal";
import { films } from "@/content/cinema";

export const metadata: Metadata = {
  title: "Cinema",
  description: "Short films, productions and the feature screenplay “Adventures in the Land of Music” by Iñigo Marcos.",
};

export default function CinemaPage() {
  const directed = films.filter((f) => f.role.startsWith("Director"));
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main">
        <PageHeader
          name="Cinema"
          lead="the"
          kicker={
            <>
              {films.length} productions <em>·</em> {directed.length} <em>written &amp; directed</em>
            </>
          }
          deck={
            <>
              Writer and director of <em>{directed.map((d) => d.title).join(", ").replace(/, ([^,]*)$/, " and $1")}</em>, producer
              on the Santaolalla project <em>Imagen Sonora</em>, and on set as production assistant, electrician and videographer.
            </>
          }
        />
        <div className="mt-16 md:mt-24">
          <Screenplay />
        </div>
        <div className="mt-28 md:mt-40">
          <Filmstrip />
        </div>
        <RevealObserver />
      </main>
    </ViewTransition>
  );
}
