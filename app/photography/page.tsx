import type { Metadata } from "next";
import { ViewTransition } from "react";
import { PhotoReel } from "@/components/photo/PhotoReel";
import { AnalogSection, DigitalSection } from "@/components/photo/Galleries";
import { RevealObserver } from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Photography",
  description: "Analog and digital photographs by Iñigo Marcos.",
};

export default function PhotographyPage() {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main id="main">
        {/* the headline: a film canister wearing the logo, the photographs rolling out of it as you scroll */}
        <PhotoReel />
        <div className="frame mt-10 md:mt-14">
          <p className="t-subtitle t-subtitle--lede">
            Two cameras, two habits: film for the street and for trips, digital for night and distance. Click any
            photograph to see it large.
          </p>
        </div>

        <section aria-labelledby="analog-title" className="frame mt-16 md:mt-24">
          <div className="t-section">
            <p className="t-credit">Shot on 35mm film</p>
            <h2 id="analog-title" className="t-section-title">
              Analog
            </h2>
          </div>
          <div className="mt-10">
            <AnalogSection />
          </div>
        </section>

        <section aria-labelledby="digital-title" className="mt-32 md:mt-48">
          <div className="frame">
            <div className="t-section">
              <p className="t-credit">Cities at night · long exposures · wide landscapes</p>
              <h2 id="digital-title" className="t-section-title">
                Digital
              </h2>
            </div>
            <div className="mt-10" />
            <DigitalSection />
          </div>
        </section>
        <RevealObserver />
      </main>
    </ViewTransition>
  );
}
