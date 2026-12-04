import { ViewTransition, type ReactNode } from "react";

/**
 * Section front for inner pages (Phantom Thread "Atelier"): a small italic article riding high before the name in
 * bold capitals ("the CINEMA"), the facts below in tracked capitals, then the deck. The title shares a
 * view-transition name with the matching tile on the front page, so it morphs across the navigation.
 */
export function PageHeader({
  name,
  word,
  lead,
  kicker,
  deck,
  aside,
}: {
  name: string;
  /** what the title shows, when it differs from the page name (defaults to the name) */
  word?: string;
  /** the small italic word before the title, e.g. "the" */
  lead?: string;
  kicker: ReactNode;
  deck: ReactNode;
  aside?: ReactNode;
}) {
  const shown = word ?? name;
  return (
    <header className="pt-12 md:pt-20">
      <h1 className="frame t-display t-display--page" aria-label={lead ? `${lead} ${shown}` : shown}>
        <ViewTransition name={`title-${name.toLowerCase()}`} share="morph" default="none">
          <span className="inline-block" aria-hidden>
            {lead && <em className="t-lead">{lead}</em>}
            {shown}
          </span>
        </ViewTransition>
      </h1>
      <p className="frame t-subtitle mt-5 !text-[clamp(16px,1.6vw,22px)]">{kicker}</p>
      <div className="frame mt-8 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end md:gap-0">
        <p className="t-subtitle t-subtitle--lede md:col-span-7">{deck}</p>
        {aside && <div className="md:col-span-5 md:justify-self-end">{aside}</div>}
      </div>
    </header>
  );
}
