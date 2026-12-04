import type { Metadata } from "next";
import Image from "next/image";
import { films, screenplay } from "@/content/cinema";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { drawings } from "@/content/drawings";
import { site } from "@/content/site";
import s from "./clean.module.css";

/**
 * TEMPORARY: three ways to make the site calmer, drawn as small page mock-ups in one typeface
 * (Cormorant Garamond). Not linked from anywhere; delete this folder once an option is approved.
 */
export const metadata: Metadata = { title: "Clean-up options", robots: { index: false, follow: false } };

const directed = films.filter((f) => f.role.startsWith("Director"));
const tiles = [
  { name: "Cinema", count: `${films.length} films`, img: films[2].src },
  { name: "Photography", count: `${photoAnalog.length + photoDigital.length} photographs`, img: photoAnalog[9].src },
  { name: "Drawings", count: `${drawings.length} drawings`, img: drawings[0].src },
];

export default function CleanOptions() {
  return (
    <main id="main" className={s.root}>
      <header className={`frame ${s.intro}`}>
        <p className={s.eyebrow}>For approval</p>
        <h1 className={s.h1}>A calmer site, three ways</h1>
        <p className={s.lede}>
          All three use <b>one typeface</b> for everything (Cormorant Garamond: titles, text, menu, captions), cut every
          repeated line and every sentence that explains the interface. They differ in how much is left.
        </p>
        <div className={s.rules}>
          <p className={s.rulesTitle}>Applies to every option</p>
          <ul>
            <li>Courier goes; the whole site is set in Cormorant Garamond.</li>
            <li>“Ciudad de México / Madrid” appears once (the header clocks), not ten times.</li>
            <li>The scrolling words band and the city clocks under the name are removed.</li>
            <li>No instructions (“Click any photograph…”, “Each sheet arrives crumpled…”).</li>
            <li>Each film is listed once, on Cinema; About no longer repeats it.</li>
            <li>One CV button and one contact link per page.</li>
          </ul>
        </div>
        <nav className={s.jump}>
          {["A", "B", "C"].map((l) => (
            <a key={l} href={`#option-${l.toLowerCase()}`} className="t-link">
              Option {l}
            </a>
          ))}
        </nav>
      </header>

      {/* ============ A ============ */}
      <Option
        id="a"
        letter="A"
        name="Edited"
        words="about 520 words in all (now ~1,270)"
        note="The site as it is, with the excess taken out. Every page keeps its sections; each section says one thing."
        cuts={[
          ["Home", "Name, one line, the collage and three section tiles (name + count). The “Between the call sheet…” column goes; its facts live on About."],
          ["Cinema", "Title, one-line intro, the screenplay (title, one-line story, request button, excerpt), then each film once: title, role, year, one line."],
          ["Photography", "The reel, then Analog and Digital. The intro paragraph and the meta lines above the reel go."],
          ["Drawings", "Title and the drawings. The intro and the medium list go (each caption already names the medium)."],
          ["About", "Three-line bio, Experience, Education, Skills. The facts sidebar, the long “working towards” text, University projects (that’s Cinema) and the second Languages list go."],
        ]}
      >
        <Mock label="Home">
          <div className={s.pad}>
            <NameC />
            <p className={s.line}>Filmmaker and photographer</p>
            <div className={s.collage}>
              {[films[2].src, photoAnalog[9].src, drawings[0].src, photoDigital[8].src, photoAnalog[6].src].map((src, i) => (
                <div key={src} className={s[`c${i}` as keyof typeof s]}>
                  <Image src={src} alt="" fill sizes="20vw" className={s.cover} />
                </div>
              ))}
            </div>
            <div className={s.tiles}>
              {tiles.map((t) => (
                <div key={t.name}>
                  <div className={s.tileImg}>
                    <Image src={t.img} alt="" fill sizes="15vw" className={s.cover} />
                  </div>
                  <p className={s.tileName}>{t.name}</p>
                  <p className={s.small}>{t.count}</p>
                </div>
              ))}
            </div>
          </div>
        </Mock>
        <Mock label="About">
          <div className={s.pad}>
            <p className={s.pageTitle}>
              <em>about</em> IÑIGO
            </p>
            <p className={s.body}>
              Producer and director, born in Mexico City, trained at TAI in Madrid. He works between the production office
              and the set, and carries a film camera and a sketchbook between shoots.
            </p>
            <p className={s.btnRow}>
              <span className={s.btn}>Download CV</span>
              <span className={s.btnGhost}>Contact</span>
            </p>
            <Cv />
          </div>
        </Mock>
      </Option>

      {/* ============ B ============ */}
      <Option
        id="b"
        letter="B"
        name="Gallery"
        words="about 230 words in all"
        note="The work does the talking. Pictures first and large, words only where a name or a date is needed. Captions are just the title."
        cuts={[
          ["Home", "The name and the collage, nothing else. The menu already leads to the sections, so the tiles go too."],
          ["Cinema", "Each film as a large still with its title and year; role on hover. The screenplay is one card: title, one line, request button."],
          ["Photography", "The reel, then the photographs. Analog / Digital become two small labels instead of section headings."],
          ["Drawings", "The drawings only. Title on hover."],
          ["About", "Two sentences, the CV button and the email. Experience and education live in the CV PDF."],
        ]}
      >
        <Mock label="Home">
          <div className={s.pad}>
            <NameC />
            <div className={`${s.collage} ${s.collageBig}`}>
              {[films[2].src, photoAnalog[9].src, drawings[0].src, photoDigital[8].src, photoAnalog[6].src].map((src, i) => (
                <div key={src} className={s[`c${i}` as keyof typeof s]}>
                  <Image src={src} alt="" fill sizes="20vw" className={s.cover} />
                </div>
              ))}
            </div>
          </div>
        </Mock>
        <Mock label="About">
          <div className={s.pad}>
            <p className={s.pageTitle}>
              <em>about</em> IÑIGO
            </p>
            <p className={s.body}>
              Producer and director from Mexico City, working in Madrid. He makes films from both sides of the call sheet.
            </p>
            <p className={s.btnRow}>
              <span className={s.btn}>Download CV</span>
            </p>
            <p className={s.mail}>{site.email}</p>
          </div>
        </Mock>
      </Option>

      {/* ============ C ============ */}
      <Option
        id="c"
        letter="C"
        name="Index"
        words="about 380 words in all"
        note="Typographic and very still. The home page is a table of contents: four big titles, a picture appears beside each on hover. Inner pages as in A."
        cuts={[
          ["Home", "The name, then CINEMA / PHOTOGRAPHY / DRAWINGS / ABOUT as large lines with a count. No collage; one picture follows the cursor."],
          ["Cinema", "Films as a list: title, role, year. A still opens on hover. The screenplay keeps its excerpt."],
          ["Photography", "The reel, then Analog and Digital."],
          ["Drawings", "Title and the drawings."],
          ["About", "As in A: short bio, Experience, Education, Skills."],
        ]}
      >
        <Mock label="Home">
          <div className={s.pad}>
            <NameC />
            <ol className={s.index}>
              {[...tiles, { name: "About", count: "CV and contact", img: "" }].map((t, i) => (
                <li key={t.name} className={s.indexRow}>
                  <span className={s.indexNum}>
                    <em>{["i", "ii", "iii", "iv"][i]}.</em>
                  </span>
                  <span className={s.indexName}>{t.name}</span>
                  <span className={s.small}>{t.count}</span>
                  {i === 1 && (
                    <span className={s.indexPeek}>
                      <Image src={t.img} alt="" fill sizes="12vw" className={s.cover} />
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </div>
        </Mock>
        <Mock label="Cinema">
          <div className={s.pad}>
            <p className={s.pageTitle}>
              <em>the</em> CINEMA
            </p>
            <p className={s.body}>
              Short films, a feature screenplay, and work on other people’s sets.
            </p>
            <div className={s.credit}>Feature screenplay · 2025</div>
            <p className={s.sectionTitle}>
              <em>{screenplay.title}</em>
            </p>
            <ol className={s.filmList}>
              {films.slice(0, 5).map((f) => (
                <li key={f.title}>
                  <span>{f.title}</span>
                  <span className={s.small}>
                    {f.role.split(" & ")[0]}, {f.year}
                  </span>
                </li>
              ))}
            </ol>
            <p className={s.small}>
              {directed.length} written and directed · {films.length - directed.length} on other sets
            </p>
          </div>
        </Mock>
      </Option>

      <p className={`frame ${s.outro}`}>
        Tell me the letter, or a mix (for example “B for the home page, A for the inner pages”).
      </p>
    </main>
  );
}

function NameC() {
  return (
    <p className={s.name}>
      <span>IÑIGO</span>
      <em>Marcos</em>
      <span className={s.thin}>LLAMAS</span>
    </p>
  );
}

function Cv() {
  return (
    <div className={s.cv}>
      <p className={s.credit}>Experience</p>
      <ul>
        <li>
          <span>Trainee producer, WPP Production</span>
          <span className={s.small}>2026</span>
        </li>
        <li>
          <span>Production assistant, Anafilms</span>
          <span className={s.small}>2024</span>
        </li>
        <li>
          <span>Producer, Imagen Sonora</span>
          <span className={s.small}>2024</span>
        </li>
      </ul>
      <p className={s.credit}>Education</p>
      <ul>
        <li>
          <span>BA Audiovisual Production, TAI</span>
          <span className={s.small}>2020–2025</span>
        </li>
      </ul>
    </div>
  );
}

function Option({
  id,
  letter,
  name,
  words,
  note,
  cuts,
  children,
}: {
  id: string;
  letter: string;
  name: string;
  words: string;
  note: string;
  cuts: [string, string][];
  children: React.ReactNode;
}) {
  return (
    <section id={`option-${id}`} className={`frame ${s.option}`} aria-labelledby={`opt-${id}`}>
      <h2 id={`opt-${id}`} className={s.optTitle}>
        <span className={s.letter}>{letter}</span> {name}
      </h2>
      <p className={s.optNote}>
        {note} <span className={s.small}>({words})</span>
      </p>
      <div className={s.mocks}>{children}</div>
      <dl className={s.cuts}>
        {cuts.map(([page, what]) => (
          <div key={page}>
            <dt>{page}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Mock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className={s.mock}>
      <figcaption className={s.mockLabel}>{label}</figcaption>
      <div className={s.screen}>
        <div className={s.bar}>
          <span>Cinema · Photography · Drawings · About</span>
          <span>CDMX 12:00 · MAD 19:00</span>
        </div>
        {children}
      </div>
    </figure>
  );
}
