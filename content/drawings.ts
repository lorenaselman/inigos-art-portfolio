import type { Drawing } from "./types";

const aic = (author: string, source: string) => ({ author, source, licence: "Public domain (CC0), Art Institute of Chicago" });

/**
 * Drawings and paintings. Each one starts crumpled and unfolds.
 * TODO real asset: all eight are public-domain museum works standing in for Iñigo's own drawings.
 * Keep `mediumShort` to one of Oils / Charcoal / Watercolour: it drives the hover label.
 */
export const drawings: Drawing[] = [
  { src: "/work/drawings/woman-in-profile-turned-right.jpg", width: 1600, height: 1133, title: "Woman in profile", year: 2023, medium: "Charcoal on cream wove paper", mediumShort: "Charcoal", size: "42 × 30 cm", link: "#", alt: "Charcoal portrait of an older woman in profile, facing right, her hair pulled back.", credit: aic("Paula Modersohn-Becker", "https://www.artic.edu/artworks/94578") },
  { src: "/work/drawings/oil-sketch-for-a-sunday-on-la.jpg", width: 1600, height: 980, title: "Sunday in the park", year: 2024, medium: "Oil on panel", mediumShort: "Oils", size: "16 × 25 cm", link: "#", alt: "Small oil sketch in dabs of colour: figures with parasols resting on a sunny riverbank.", credit: aic("Georges Seurat", "https://www.artic.edu/artworks/61616") },
  { src: "/work/drawings/after-the-hurricane-bahamas.jpg", width: 1600, height: 1123, title: "After the storm", year: 2024, medium: "Watercolour over graphite", mediumShort: "Watercolour", size: "38 × 54 cm", link: "#", alt: "Watercolour of a man lying on a beach beside the wreck of a small boat, dark sea and sky behind.", credit: aic("Winslow Homer", "https://www.artic.edu/artworks/16776") },
  { src: "/work/drawings/sketches-of-legs-and-feet.jpg", width: 843, height: 654, title: "Studies of legs and feet", year: 2022, medium: "Charcoal and graphite", mediumShort: "Charcoal", size: "48 × 62 cm", link: "#", alt: "Charcoal figure studies of bent legs and feet drawn several times on one sheet.", credit: aic("John Singer Sargent", "https://www.artic.edu/artworks/7231") },
  { src: "/work/drawings/unfinished-study-of-sheep.jpg", width: 1600, height: 1946, title: "Flock, unfinished", year: 2025, medium: "Oil on canvas", mediumShort: "Oils", size: "60 × 50 cm", link: "#", alt: "Dark, loosely brushed oil study of a flock of sheep in brown and ochre tones.", credit: aic("Constant Troyon", "https://www.artic.edu/artworks/898") },
  { src: "/work/drawings/green-and-blue-the-dancer.jpg", width: 843, height: 1251, title: "The dancer", year: 2025, medium: "Watercolour and gouache", mediumShort: "Watercolour", size: "28 × 18 cm", link: "#", alt: "Pale watercolour of a young dancer in a long, sheer green dress, arms held out.", credit: aic("James McNeill Whistler", "https://www.artic.edu/artworks/111164") },
  { src: "/work/drawings/landzicht-farm-compositional-study.jpg", width: 843, height: 635, title: "Farm by the water", year: 2023, medium: "Charcoal on blue laid paper", mediumShort: "Charcoal", size: "30 × 40 cm", link: "#", alt: "Charcoal study of a farmhouse hidden behind dark trees, reflected in still water.", credit: aic("Piet Mondrian", "https://www.artic.edu/artworks/88464") },
  { src: "/work/drawings/study-for-the-horse-fair.jpg", width: 1600, height: 786, title: "Horse fair", year: 2026, medium: "Oil on canvas", mediumShort: "Oils", size: "25 × 50 cm", link: "#", alt: "Warm sepia oil study of horses and riders crowding across a wide canvas.", credit: aic("Rosa Bonheur", "https://www.artic.edu/artworks/93781") },
];
