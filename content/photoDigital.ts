import type { DigitalPhoto } from "./types";

const unsplash = (author: string, source: string) => ({ author, source, licence: "Unsplash Licence" });
const base = { width: 1200, height: 1500, medium: "Digital" } as const;
const camera = "Sony A7 III"; // TODO real asset: Iñigo's real body

/**
 * Digital work, shown in a clean grid with EXIF captions.
 * TODO real asset: all nine are stock photographs; the EXIF values are invented samples.
 */
export const photoDigital: DigitalPhoto[] = [
  { ...base, src: "/work/photo-digital/digital-01.jpg", title: "Bridge at night", year: 2025, link: "#", alt: "A suspension bridge lit up at night in black and white, with the city skyline behind.", exif: { camera, lens: "24–70mm GM", focal: "35mm", aperture: "f/8", shutter: "4s", iso: 100 }, credit: unsplash("Oleg Chursin", "https://unsplash.com/photos/IoCWq07GaG4") },
  { ...base, src: "/work/photo-digital/digital-02.jpg", title: "Windmill", year: 2024, link: "#", alt: "White houses and a windmill on a cliff top under a pale sky.", exif: { camera, lens: "24–70mm GM", focal: "50mm", aperture: "f/11", shutter: "1/500", iso: 100 }, credit: unsplash("Margaret Barley", "https://unsplash.com/photos/Qo51KwK1dKg") },
  { ...base, src: "/work/photo-digital/digital-03.jpg", title: "Canal", year: 2024, link: "#", alt: "Small boats moored on a canal in front of painted houses.", exif: { camera, lens: "35mm f/1.8", focal: "35mm", aperture: "f/5.6", shutter: "1/320", iso: 200 }, credit: unsplash("Linh Nguyen", "https://unsplash.com/photos/agkblvPff5U") },
  { ...base, src: "/work/photo-digital/digital-04.jpg", title: "Billboards", year: 2025, link: "#", alt: "A busy square at night filled with bright advertising screens.", exif: { camera, lens: "35mm f/1.8", focal: "35mm", aperture: "f/1.8", shutter: "1/125", iso: 1600 }, credit: unsplash("Wojtek Witkowski", "https://unsplash.com/photos/h7rOzTmGxWE") },
  { ...base, src: "/work/photo-digital/digital-05.jpg", title: "Long exposure", year: 2025, link: "#", alt: "Curving red and white light trails of traffic on a road at dusk.", exif: { camera, lens: "24–70mm GM", focal: "24mm", aperture: "f/16", shutter: "20s", iso: 50 }, credit: unsplash("Caleb George", "https://unsplash.com/photos/URmkfvtK3Qw") },
  { ...base, src: "/work/photo-digital/digital-06.jpg", title: "Yellow cabs", year: 2025, link: "#", alt: "Yellow taxis queuing in a street between tall buildings.", exif: { camera, lens: "85mm f/1.8", focal: "85mm", aperture: "f/2.8", shutter: "1/250", iso: 400 }, credit: unsplash("Andrew Ruiz", "https://unsplash.com/photos/bI2j1olMXUA") },
  { ...base, src: "/work/photo-digital/digital-07.jpg", title: "Skyline", year: 2026, link: "#", alt: "A dense city skyline in soft morning haze seen from a high roof.", exif: { camera, lens: "24–70mm GM", focal: "70mm", aperture: "f/8", shutter: "1/640", iso: 100 }, credit: unsplash("Philipp Henzler", "https://unsplash.com/photos/dgE3lWVyDh8") },
  { ...base, src: "/work/photo-digital/digital-08.jpg", title: "Glacier lake", year: 2026, link: "#", alt: "A still turquoise lake below snow-capped mountains and pine forest.", exif: { camera, lens: "16–35mm", focal: "16mm", aperture: "f/11", shutter: "1/200", iso: 100 }, credit: unsplash("Tanvi Malik", "https://unsplash.com/photos/OeC1wIsKNpk") },
  { ...base, src: "/work/photo-digital/digital-09.jpg", title: "Night sky", year: 2026, link: "#", alt: "The Milky Way over a dark horizon with a meteor streaking across.", exif: { camera, lens: "16–35mm", focal: "16mm", aperture: "f/2.8", shutter: "25s", iso: 3200 }, credit: unsplash("Juskteez Vu", "https://unsplash.com/photos/TIrXot28Znc") },
];
