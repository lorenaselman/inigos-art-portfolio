import type { Film } from "./types";

const unsplash = (author: string, source: string) => ({ author, source, licence: "Unsplash Licence" });

/**
 * Short films and productions. Order = order on the filmstrip.
 * TODO real asset: every `src` below is a stock still standing in for a real frame grab.
 * TODO real asset: every `link` is a placeholder; point it at Vimeo / YouTube / the festival page.
 */
export const films: Film[] = [
  {
    title: "Periquete",
    role: "Director & writer",
    year: 2023,
    medium: "Short film · fiction",
    logline: "A single afternoon in a Madrid street, in the time it takes to say “un periquete”.",
    src: "/work/cinema/periquete.jpg",
    width: 1920,
    height: 804,
    alt: "A narrow city street between brick buildings with fire escapes, cars parked down one side.",
    link: "#periquete", // TODO real asset
    credit: unsplash("Nicholas Swanson", "https://unsplash.com/photos/SyBYM8R6VU4"),
  },
  {
    title: "Uñas Largas",
    role: "Director & writer",
    year: 2024,
    medium: "Short film · drama",
    logline: "A pair of white heels against a red curtain, and the night they belonged to.",
    src: "/work/cinema/unas-largas.jpg",
    width: 1920,
    height: 804,
    alt: "A pair of white high-heeled shoes on the floor in front of a dark red curtain.",
    link: "#unas-largas", // TODO real asset
    credit: unsplash("Alejandro Escamilla", "https://unsplash.com/photos/jVb0mSn0LbE"),
  },
  {
    title: "Respira",
    role: "Director & writer",
    year: 2025,
    medium: "Short film · fiction",
    logline: "A man stands at the edge of a lake until the fog decides for him.",
    src: "/work/cinema/respira.jpg",
    width: 1920,
    height: 804,
    alt: "A figure seen from behind, standing at the edge of a lake covered in morning fog.",
    link: "#respira", // TODO real asset
    credit: unsplash("Todd Quackenbush", "https://unsplash.com/photos/Nk5rSNq13sM"),
  },
  {
    title: "Buscando a Walter",
    role: "Production assistant",
    year: 2022,
    medium: "Short film · comedy",
    logline: "Everyone has seen Walter. Nobody can say where he went.",
    src: "/work/cinema/buscando-a-walter.jpg",
    width: 1920,
    height: 804,
    alt: "A man in a dark suit walking alone across an empty road with white lane markings.",
    link: "#buscando-a-walter", // TODO real asset
    credit: unsplash("Alejandro Escamilla", "https://unsplash.com/photos/du_OrQAA4r0"),
  },
  {
    title: "Cuestión de fe",
    role: "Electrician",
    year: 2022,
    medium: "Short film · drama",
    logline: "A question asked under a vaulted ceiling, answered by the light.",
    src: "/work/cinema/cuestion-de-fe.jpg",
    width: 1920,
    height: 804,
    alt: "Tall white pointed arches of a church nave, lit warmly from below.",
    link: "#cuestion-de-fe", // TODO real asset
    credit: unsplash("Jeff Sheldon", "https://unsplash.com/photos/u3gES0SUsnI"),
  },
  {
    title: "Espectáculo musical",
    role: "Videographer",
    year: 2023,
    medium: "Live performance · conducted by Alberto Raya Buenache",
    logline: "A full concert, filmed from the pit and the wings.",
    src: "/work/cinema/espectaculo-musical.jpg",
    width: 1920,
    height: 804,
    alt: "Black and white photograph of a singer with a guitar on stage, backlit by spotlights.",
    link: "#espectaculo-musical", // TODO real asset
    credit: unsplash("Gonzalo Poblete", "https://unsplash.com/photos/C1tnzdAmPE8"),
  },
  {
    title: "Imagen Sonora",
    role: "Producer",
    year: 2024,
    medium: "Santaolalla project · TAI × Madrid Film Office",
    logline: "Producer of two of the four films (teams “Metro” and “Retiro”): budget, logistics and set.",
    src: "/work/cinema/imagen-sonora.jpg",
    width: 1920,
    height: 804,
    alt: "Beams of white stage light fanning out over the raised hands of a concert crowd.",
    link: "#imagen-sonora", // TODO real asset
    credit: unsplash("Daniel Robert", "https://unsplash.com/photos/MRxD-J9-4ps"),
  },
];

export type ScriptLine =
  | { kind: "scene"; text: string }
  | { kind: "action"; text: string }
  | { kind: "character"; text: string }
  | { kind: "parenthetical"; text: string }
  | { kind: "dialogue"; text: string }
  | { kind: "transition"; text: string };

/**
 * PLACEHOLDER EXCERPT, written only to show the screenplay typesetting.
 * TODO real asset: replace with a real page from "Adventures in the Land of Music".
 */
export const screenplay = {
  title: "Adventures in the Land of Music",
  credit: "Written by Iñigo Marcos",
  note: "Thesis feature screenplay · TAI, Madrid · 2025",
  placeholder: true,
  lines: [
    { kind: "scene", text: "EXT. MÉRIDA, YUCATÁN – ROOFTOP – DUSK" },
    { kind: "action", text: "Heat still rising off the concrete. A water tank, a satellite dish, a clothesline of white shirts going pink in the last light." },
    { kind: "action", text: "LUCAS (17) sits cross-legged with a guitar missing its top string. He tunes the five that are left to a sound only he can hear." },
    { kind: "character", text: "LUCAS" },
    { kind: "parenthetical", text: "(to the guitar)" },
    { kind: "dialogue", text: "One more night. Then you can be quiet forever." },
    { kind: "action", text: "Below, the street goes silent. Not quiet. Silent. A car horn opens its mouth and nothing comes out." },
    { kind: "action", text: "Lucas plays a chord. The shirts on the line lift, all at once, as if somebody far away had breathed in." },
    { kind: "character", text: "ABUELA RITA (O.S.)" },
    { kind: "dialogue", text: "Lucas. Whatever you are doing up there, stop doing it." },
    { kind: "character", text: "LUCAS" },
    { kind: "dialogue", text: "I'm not doing anything. It's doing me." },
    { kind: "action", text: "He plays the chord again. The city lights flicker in time." },
    { kind: "transition", text: "SMASH CUT TO:" },
  ] satisfies ScriptLine[],
};
