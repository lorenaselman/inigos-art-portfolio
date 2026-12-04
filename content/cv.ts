/**
 * CV data, transcribed from reference/cv-source.pdf.
 *
 * PRIVACY: this file is public. It deliberately leaves out the References section
 * and every phone number. Do not add them here: the site and the public PDF are
 * both generated from this file.
 */

export type CvEntry = {
  title: string;
  org: string;
  place: string;
  /** Shown as written; `sort` orders the timeline. */
  when: string;
  sort: number;
  points: string[];
};

export const aspiration = {
  // DRAFT for Iñigo to edit.
  paragraphs: [
    "I want to make films from both sides of the call sheet. As a producer I have learned to love the unglamorous parts: the budget that has to close, the truck that has to arrive, the permit that comes through at the last minute. As a writer and director I want to use that discipline to protect the strange, personal stories that are usually the first thing a schedule cuts.",
    "My aim is to work as a producer and director who can carry a project from the first page of the script to the last day of the shoot, building teams where the people who manage the money and the people who chase the image are on the same side.",
  ],
};

export const experience: CvEntry[] = [
  {
    title: "Trainee producer",
    org: "WPP Production",
    place: "Madrid",
    when: "2026",
    sort: 2026,
    points: ["Vendor sourcing", "On-location and virtual production (VP) studio production", "Budget review"],
  },
  {
    title: "Production assistant (internship)",
    org: "Anafilms",
    place: "Madrid",
    when: "Sept–Nov 2024",
    sort: 2024.8,
    points: [
      "Assistant to the CEO",
      "Support to the technical department on set",
      "Networking and search for national and international buyers and suppliers",
    ],
  },
  {
    title: "Producer, “Imagen Sonora” (Santaolalla project)",
    org: "TAI × Madrid Film Office",
    place: "Madrid",
    when: "Apr–June 2024",
    sort: 2024.4,
    points: [
      "Producer of two of the four projects (teams “Metro” and “Retiro”)",
      "Budget management and structure",
      "Logistics and transport of props and technical equipment",
      "Production assistant on set",
    ],
  },
];

export const university: CvEntry[] = [
  {
    title: "Thesis: feature film screenplay",
    org: "TAI",
    place: "Madrid",
    when: "2025",
    sort: 2025,
    points: ["“Adventures in the Land of Music”"],
  },
  {
    title: "University projects",
    org: "TAI",
    place: "Madrid",
    when: "2020–2025",
    sort: 2020,
    points: [
      "Director and writer: “Periquete”, “Uñas Largas”, “Respira”",
      "Production assistant: “Buscando a Walter”",
      "Electrician: “Cuestión de fe”",
      "Videographer: “Espectáculo musical”, conducted by Alberto Raya Buenache",
    ],
  },
];

export const education: CvEntry[] = [
  {
    title: "Bachelor of Arts in Audiovisual Production",
    org: "Transforming Arts Institute (TAI)",
    place: "Madrid",
    when: "2020–2025",
    sort: 2025,
    points: [],
  },
  {
    title: "High school",
    org: "Madison International School",
    place: "Mérida, Yucatán, Mexico",
    when: "2018–2020",
    sort: 2018,
    points: [],
  },
];

export const programs = [
  "Avid Media Composer",
  "Avid Pro Tools",
  "Adobe Premiere Pro",
  "Movie Magic Scheduling",
  "Microsoft Excel",
  "Final Draft 13",
];

export const skills = [
  "Guitar: classical, electro-acoustic, electric",
  "DJing and mixing",
  "Photography: analog and digital",
  "Painting: oils, charcoal, watercolour",
  "Black belt in Karate-Do",
];

export const languages = [
  { name: "Spanish", level: "Native" },
  { name: "English", level: "Bilingual" },
];

export const interests = [
  "Reading and writing",
  "Sport: tennis, golf, archery, mountain biking, hiking",
  "Travelling",
  "Art: music, painting, ceramics, filmmaking",
];
