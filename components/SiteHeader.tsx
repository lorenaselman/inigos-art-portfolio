"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav, site } from "@/content/site";
import { ThemeSlider } from "./ThemeSlider";
import { CityClocks } from "./CityClocks";
import { Logo } from "./Logo";

/** Nav on the left, the logo in the middle, the two cities' clocks and the Bright/Dark slider on the right. */
export function SiteHeader() {
  const path = usePathname();

  return (
    <header data-site-header className="relative z-40" style={{ viewTransitionName: "site-header" }}>
      <div className="frame grid grid-cols-[auto_1fr] items-center gap-4 py-3 lg:grid-cols-[1fr_auto_1fr] lg:py-5">
        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex items-center gap-7 text-[16px]">
            {nav.map((n) => {
              const on = path.startsWith(n.href);
              return (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className={`link-underline py-2 transition-colors duration-200 ${on ? "text-ink" : "text-muted hover:text-ink"}`}
                    aria-current={on ? "page" : undefined}
                    transitionTypes={["nav-forward"]}
                  >
                    {n.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* the logo: interactive on the front page (press it a few times), a quiet blinking link elsewhere */}
        {path === "/" ? (
          <Logo size={66} className="justify-self-start text-ink lg:justify-self-center" label={site.name} />
        ) : (
          <Link
            href="/"
            className="pressable justify-self-start inline-flex min-h-11 items-center px-1 text-ink lg:justify-self-center"
            aria-label={`${site.name}, home`}
            transitionTypes={["nav-back"]}
          >
            <Logo size={46} interactive={false} label={site.name} />
          </Link>
        )}

        <div className="flex items-center justify-end gap-6">
          <CityClocks className="hidden lg:block" />
          <ThemeSlider />
        </div>
      </div>

      {/* phone and tablet: the four sections as one quiet row (Courier needs more room than Times did) */}
      <nav aria-label="Sections" className="frame lg:hidden">
        <ul className="-mx-2 flex justify-between pb-1 text-[16px]">
          {nav.map((n) => {
            const on = path.startsWith(n.href);
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  className={`link-underline inline-flex min-h-11 items-center px-2 ${on ? "text-ink" : "text-muted"}`}
                  aria-current={on ? "page" : undefined}
                >
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
