import Image from "next/image";
import { films } from "@/content/cinema";
import s from "./Filmstrip.module.css";

/** The films as wide 2.39:1 stills, each with its title, Iñigo's role, the year and one line. */
export function Filmstrip() {
  return (
    <section aria-labelledby="films-title" className="frame">
      <div className="t-section">
        <p className="t-credit">
          On set with <b>Iñigo Marcos</b>
        </p>
        <h2 id="films-title" className="t-section-title">
          Short films and productions
        </h2>
      </div>

      <ol className={s.reel}>
        {films.map((f) => (
          <li key={f.title} className={s.row} data-reveal>
            <a href={f.link} className={s.frameLink} aria-label={`${f.title} (${f.year}), ${f.role}. Watch the film`}>
              <div className={s.gate}>
                <Image src={f.src} alt={f.alt} width={f.width} height={f.height} sizes="(min-width: 1024px) 64vw, 100vw" className={s.img} />
              </div>
            </a>
            <div className={s.info}>
              <h3 className={s.title}>
                <a href={f.link} className="link-underline">
                  {f.title}
                </a>
              </h3>
              <p className={s.roleLine}>
                {f.role}, {f.year}
              </p>
              <p className={s.logline}>{f.logline}</p>
              <a href={f.link} className={`${s.watch} kicker`}>
                Watch <span aria-hidden>→</span>
              </a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
