import type { Metadata } from "next";
import { ViewTransition } from "react";
import { PageHeader } from "@/components/PageHeader";
import { DrawingsDesk } from "@/components/drawings/DrawingsDesk";
import { RevealObserver } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Drawings",
  description: "Oils, charcoal and watercolour by Iñigo Marcos.",
};

export default function DrawingsPage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main">
        <PageHeader
          name="Drawings"
          lead="the"
          kicker={
            <>
              Oils <em>·</em> charcoal <em>&amp;</em> watercolour
            </>
          }
          deck="The sketchbook comes along to set and on every trip. Each sheet arrives crumpled and opens as you reach it. Click one to see it large."
        />
        <section aria-labelledby="desk-title" className="mt-16 overflow-x-clip md:mt-28">
          <h2 id="desk-title" className="sr-only">
            The drawings
          </h2>
          <div className="frame">
            <DrawingsDesk />
          </div>
        </section>
        <RevealObserver />
      </main>
    </ViewTransition>
  );
}
