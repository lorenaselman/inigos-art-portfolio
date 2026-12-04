import { screenplay, type ScriptLine } from "@/content/cinema";
import { mailto, site } from "@/content/site";
import s from "./Screenplay.module.css";

const cls: Record<ScriptLine["kind"], string> = {
  scene: s.scene,
  action: s.action,
  character: s.character,
  parenthetical: s.parenthetical,
  dialogue: s.dialogue,
  transition: s.transition,
};

/** A page of the thesis screenplay, typeset in true screenplay format; lines rise in one by one as they scroll in. */
export function Screenplay() {
  const href = mailto(site.email, site.scriptRequest.subject, site.scriptRequest.body);
  return (
    <section aria-labelledby="script-title" className="frame">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-0">
        <div className="lg:col-span-4 lg:pr-[var(--gutter)]">
          <div className="lg:sticky lg:top-10">
            <p className="t-credit">{screenplay.note}</p>
            <h2 id="script-title" className="t-section-title t-section-title--s mt-3">
              {screenplay.title}
            </h2>
            <p className="mt-4 text-[17px] leading-[1.6] max-w-[38ch] text-muted">
              A feature about a boy in Mérida whose guitar can switch the city’s sound back on. The full draft is available to
              producers, festivals and readers on request.
            </p>
            <a href={href} className="btn mt-7">
              Request the full script <span aria-hidden>↗</span>
            </a>
          </div>
        </div>

        <div className="lg:col-span-8">
          <article className={s.page} aria-label={`Excerpt from ${screenplay.title}`}>
            {screenplay.placeholder && (
              <p className={s.stamp} aria-label="Placeholder excerpt">
                Placeholder excerpt
              </p>
            )}
            <p className={s.pageNo} aria-hidden>
              1.
            </p>
            {screenplay.lines.map((l, i) => (
              <p key={i} className={`${s.line} ${cls[l.kind]}`} data-reveal>
                {l.text}
              </p>
            ))}
            <p className={s.cont} aria-hidden>
              (CONTINUED)
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
