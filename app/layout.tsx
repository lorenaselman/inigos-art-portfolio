import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { CursorGlow } from "@/components/CursorGlow";
import { site } from "@/content/site";
import "./globals.css";

/** The titling face, in the spirit of Phantom Thread's opening titles. Self-hosted by next/font at build time. */
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-pt",
});

export const metadata: Metadata = {
  title: { default: `${site.name}: cinema, photography, drawings`, template: `%s · ${site.name}` },
  description: `${site.name} is a ${site.tagline.toLowerCase()} based in ${site.city}.`,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f2f0ea" },
    { media: "(prefers-color-scheme: dark)", color: "#111a2e" },
  ],
};

/** Runs before paint: picks the stored or system theme so there is never a flash of the wrong one. */
const themeScript = `(function(){var d=document.documentElement;d.classList.add('js');try{var t=localStorage.getItem('theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.dataset.theme=t;d.style.colorScheme=t}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={cormorant.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh overflow-x-clip">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-ink focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <CursorGlow />
        <SmoothScroll />
      </body>
    </html>
  );
}
