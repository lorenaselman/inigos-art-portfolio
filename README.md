# Iñigo's Art Portfolio

> **🚧 Work in progress.** This portfolio is still being built: the design, the copy and most of the images are placeholders that will change before launch.

The portfolio of **Iñigo Marcos Llamas**, filmmaker, photographer and draftsman from Ciudad de México, working in Madrid. Four rooms: Cinema, Photography, Drawings and About. Built with Next.js, React and Motion.

## A scroll through the site

![Scrolling through the home, Cinema, Photography, Drawings and About pages](docs/media/site-tour.gif)

▶ [Watch the full tour in high quality (MP4, 1 min 20 s)](docs/media/site-tour.mp4)

## The Photography page: a roll of film

The Photography page opens on a 35mm film canister. As you scroll, the strip rolls out of the canister's lip frame by frame, the spool knob turns, and the last frame reads "End of reel" before the page continues into the Analog and Digital grids.

![The film canister on the Photography page rolling out a strip of photographs as the page scrolls](docs/media/photography-reel.gif)

▶ [Watch it in high quality (MP4)](docs/media/photography-reel.mp4)

How it's made (`components/photo/PhotoReel.*`): the canister is pure CSS (a satin metal body with a fine noise texture and a seam, rounded end caps, a knurled spool post whose texture shifts as it turns, and a contact shadow). The strip is a lacquered black film base with shaded perforations, and each frame is a real photograph with a soft inner vignette. One scroll listener drives a single `translate3d` on the strip and a CSS variable on the knob, so it stays smooth. Under reduced motion the reel stays still.

## Run it

```bash
pnpm install
pnpm dev          # http://localhost:3000
pnpm build && pnpm start
pnpm lint && pnpm typecheck
pnpm cv:pdf       # rebuilds public/inigo-marcos-cv.pdf from content/cv.ts (needs Chrome)
```

## Where things live

| What | Where |
| --- | --- |
| All words, links, images, CV | `content/*.ts` (`site.ts`, `cinema.ts`, `photoAnalog.ts`, `photoDigital.ts`, `drawings.ts`, `cv.ts`) |
| Email, Instagram, LinkedIn, script-request subject | `content/site.ts`, the only place they are written |
| Images | `public/work/{cinema,photo-analog,photo-digital,drawings}/` |
| Colour, type and spacing tokens | top of `app/globals.css`: `--bg --surface --line --muted --ink --accent` for Bright, bone #F2F0EA (`:root`), and Dark, midnight #111A2E (`[data-theme="dark"]`). The accent is rosa mexicano (#C8006A / #FF5CAD). |
| Fonts | Cormorant Garamond (self-hosted at build time with `next/font`) for titles in bold, italic and tracked capitals, set in `app/typography.css`; Courier New for body text; "Perforado" (self-hosted, in `public/fonts/`) only on the film canister. |
| Animation numbers (stamp bloom, crumple, theme fade, cursor glow) | `lib/motion.ts`: `stampConfig`, `crumpleConfig`, `themeConfig`, `cursorGlowConfig` |
| Motion references | kept locally in `reference/` (not published) |

## Swapping in the real work

1. Drop the file into the matching `public/work/...` folder (JPG or PNG, ideally 1600–2400px on the long side).
2. Open the matching `content/*.ts` file and change that entry's `src`, `width`, `height`, `alt`, `title`, `year`, `medium` and `link`.
3. Delete the entry's `credit` field and its `// TODO real asset` comment. When no entry has a `credit` left, delete the credits block in `components/SiteFooter.tsx`.

Notes:
- **Cinema stills** are shown at 2.39:1, so crop them to that ratio (e.g. 1920×804).
- **Analog photos** are shown at 3:2, digital at 4:5, in clean grids with no captions.
- **Drawings** keep their own aspect ratio. Only the title shows; `mediumShort` (`Oils`, `Charcoal` or `Watercolour`) appears on hover.
- **The screenplay excerpt** is in `content/cinema.ts` → `screenplay.lines`. Each line has a `kind` (`scene`, `action`, `character`, `parenthetical`, `dialogue`, `transition`) and is typeset in true screenplay format. Set `placeholder: false` to remove the red stamp.
- **The CV**: edit `content/cv.ts`, then run `pnpm cv:pdf`. The site and the PDF both read that file.

## Privacy

`reference/cv-source.pdf` contains the references' names, phones and emails, and Iñigo's phone number. It is git-ignored and never published. `content/cv.ts` leaves all of that out on purpose, and `pnpm cv:pdf` refuses to build if anything that looks like a phone number gets in.

## Still placeholder (swap before launch)

- **Every image.** Stills and photos are Unsplash stand-ins (via picsum.photos). Drawings are public-domain works from the Art Institute of Chicago. Each is credited in the footer under "Placeholder picture credits".
- **Every film `link`** (`#periquete` and so on) and every photo/drawing `link`.
- **The Instagram URL** in `content/site.ts`.
- **The screenplay excerpt.** I wrote it only to show the typesetting; it is not from the real script.
- **The aspiration paragraphs** in `content/cv.ts`: a draft for Iñigo to edit.
- **Sample details** to confirm or replace: film years and loglines, photo titles and film stocks, the digital EXIF values (camera, lens, settings), drawing titles, years and sizes, and the lead-story copy on the front page.

## How the effects work

- **Bright / Dark slider** (`components/ThemeSlider.*`): drag the knob, tap either word, tap the track, or use Space / ← / →. `role="switch"`, `aria-checked`. The theme is applied and stored first; the 400ms cross-fade is decoration on top, so a skipped view transition can never leave it stuck. An inline script in `<head>` sets the stored or system theme before paint.
- **Two cities** (`components/CityClocks.tsx`): live local time in Ciudad de México and Madrid, in the header and on the masthead. The About tile draws the route between them.
- **The logo** (`components/Logo.tsx`, geometry in `lib/logo.ts`, ported unchanged from `reference/logo-riso-snap.html`): ink over two off-register A24 colour layers that snap every ~520ms. It breathes, grows a little on hover, follows the cursor with its eyes and blinks. Interactive on the front page (press it repeatedly: wobbly, dizzy, then one full spin, and it always settles back to the exact rest pose); a blink-only static variant links home on the other pages. One rAF loop through refs, no React state per frame; it starts after load, runs at ~20fps while fully at rest, and pauses off-screen or in a hidden tab. Reduced motion: no automatic motion at all, presses only spread a static double vision.
- **A24 colours**: six tokens at the top of `app/globals.css` (`--a24-red` … `--a24-blue`), used only by the logo. They are still the reference's estimates; replace them with values sampled from the A24 images, then run `pnpm logo:icon` to regenerate the favicon (`app/icon.svg`, the rest pose with ink + red + green).
- **Candlelight** (`components/CursorGlow.tsx`): a faint pool of `--accent` that trails the cursor behind the content. Desktop pointers only, off under reduced motion.
- **Photo viewer** (`components/photo/StampViewer.tsx`): click a photo and it lifts off the grid to the centre on a spring (FLIP), straightening a slight tilt; its soft grid corners (`--photo-radius`) straighten to the photo's own square edges and the full, uncropped image shows, while the page dims and a brief, soft bloom plays. Close with click, Esc or swipe; ←/→ step through.
- **Drawings unfurl** (`components/drawings/UnfurlDrawing.tsx`, shader + timeline in `lib/unfurl.ts`, ported from `reference/drawings-unfurl-reference.html`, "Study no. 1"): each drawing starts as a crumpled paper ball seen from above and unfurls in place, once, when 60% of it is on screen (0.5s delay, 0.85s). One WebGL2 fragment shader per drawing: a jittered triangle mesh evaluated per pixel, with the real drawing texture-mapped through it. The context is created just before the drawing scrolls in; when the unfurl ends the canvas fades off the plain `<img>` (identical position, size and colour) over 200ms and the WebGL context is released, so the page holds at most a couple of contexts. Faint fold lines stay on the flat sheet as an SVG overlay. Reduced motion, no WebGL2, a shader error or no JavaScript all show the plain image. On narrow or low-core devices the fine wrinkle mesh is skipped; DPR is capped at 2. In development, each drawing's box exposes `__unfurl.seek(u)` for visual tests. The Drawings tile on the home page uses the same component (same drawing, same seed), so its ball and unfurl match the Drawings page exactly.
- **Page transitions**: React `<ViewTransition>`. Each front-page headline tile shares a name with its page's `h1`, so the word morphs across the navigation.
