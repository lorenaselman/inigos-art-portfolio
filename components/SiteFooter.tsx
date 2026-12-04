import Link from "next/link";
import { nav, site } from "@/content/site";
import { EmailLink } from "@/components/EmailLink";
import { films } from "@/content/cinema";
import { photoAnalog } from "@/content/photoAnalog";
import { photoDigital } from "@/content/photoDigital";
import { drawings } from "@/content/drawings";

// TODO real asset: once every placeholder is replaced, delete the credits block below.
const credits = [...films, ...photoAnalog, ...photoDigital, ...drawings].filter((w) => w.credit);
const unsplashAuthors = [...new Set(credits.filter((w) => w.credit!.licence.startsWith("Unsplash")).map((w) => w.credit!.author))];
const museum = credits.filter((w) => !w.credit!.licence.startsWith("Unsplash"));

export function SiteFooter() {
  return (
    <footer className="mt-28 bg-inverse-bg text-inverse-ink md:mt-36">
      <div className="frame pt-14 md:pt-20">
        <div className="grid gap-10 text-[16px] md:grid-cols-12">
          <p className="md:col-span-5 text-[17px] leading-[1.5]">
            Don&apos;t hesitate to contact me, I won&apos;t ghost you :)
            <br />
            <EmailLink className="underline decoration-2 decoration-accent underline-offset-4" />
          </p>
          <ul className="md:col-span-3 md:col-start-7 space-y-1">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href} className="link-underline">
                  {n.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="md:col-span-3 space-y-1">
            <li>
              <a className="link-underline" href={site.social.instagram} rel="noopener" target="_blank">
                Instagram
              </a>
            </li>
            <li>
              <a className="link-underline" href={site.social.linkedin} rel="noopener" target="_blank">
                LinkedIn
              </a>
            </li>
            <li>
              <a className="link-underline" href={site.cvPdf} download>
                CV (PDF)
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* the name returns at full width, in the inverse colours */}
      <div className="overflow-hidden" aria-hidden>
        <p className="t-display whitespace-nowrap pt-16 text-center" style={{ fontSize: "max(40px, 13.5vw)" }}>
          {site.name.split(" ")[0]} <em>{site.name.split(" ")[1]}</em>
        </p>
      </div>

      <div className="frame pb-8 pt-6">
        <details className="caption opacity-70" style={{ color: "inherit" }}>
          <summary className="cursor-pointer select-none py-2">
            © {site.fullName} · Placeholder picture credits
          </summary>
          <p className="mt-2 max-w-[64ch]">
            Stand-in photographs from Unsplash (Unsplash Licence) by {unsplashAuthors.join(", ")}. Stand-in drawings and
            paintings, public domain (CC0) via the Art Institute of Chicago:{" "}
            {museum.map((w, i) => (
              <span key={w.src}>
                <a className="underline" href={w.credit!.source} rel="noopener" target="_blank">
                  {w.credit!.author}
                </a>
                {i < museum.length - 1 ? ", " : "."}
              </span>
            ))}
          </p>
        </details>
      </div>
    </footer>
  );
}
