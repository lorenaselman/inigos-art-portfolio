/**
 * Edge-to-edge marquee: the one loud moving line on a page. Paused on hover, still under reduced motion.
 * Words alternate roman and italic, the Claqueta rhythm of the subtitles.
 */
export function Marquee({ words, className = "" }: { words: string[]; className?: string }) {
  const run = (
    <span className="flex shrink-0 items-center">
      {words.map((w, i) => (
        <span key={w} className="flex items-center">
          <span className={`px-[0.3em] ${i % 2 ? "italic" : ""}`}>{w}</span>
          {/* a small rosa mexicano dot between words */}
          <span className="mx-[0.3em] inline-block size-[0.1em] rounded-full bg-accent" />
        </span>
      ))}
    </span>
  );
  return (
    <div className={`marquee-wrap overflow-hidden ${className}`}>
      <p className="sr-only">{words.join(", ")}</p>
      <div className="marquee" aria-hidden>
        {run}
        {run}
        {run}
        {run}
      </div>
    </div>
  );
}
