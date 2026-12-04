import type { AnalogPhoto } from "./types";

const unsplash = (author: string, source: string) => ({ author, source, licence: "Unsplash Licence" });
const base = { width: 1500, height: 1000, medium: "35mm film" } as const;

/**
 * Analog roll. Grouped in strips of four on the contact sheet.
 * TODO real asset: all twelve are stock photographs standing in for scans of Iñigo's negatives.
 */
export const photoAnalog: AnalogPhoto[] = [
  { ...base, src: "/work/photo-analog/analog-01.jpg", frame: "1", stock: "Portra 400", title: "Breakwater", year: 2023, favourite: true, link: "#", alt: "A man in a dark jacket standing on a rock above waves at sunset, the light warm and hazy.", credit: unsplash("Yoni Kaplan-Nadel", "https://unsplash.com/photos/iJnZwLBOB1I") },
  { ...base, src: "/work/photo-analog/analog-02.jpg", frame: "2", stock: "Portra 400", title: "Last field", year: 2023, link: "#", alt: "A woman seen from behind, her long hair lit gold by a low sun over a field.", credit: unsplash("Alexander Shustov", "https://unsplash.com/photos/2FrX56QL7P8") },
  { ...base, src: "/work/photo-analog/analog-03.jpg", frame: "3", stock: "Gold 200", title: "Bench for two", year: 2022, link: "#", alt: "Two people on a wooden bench facing a hazy bay with a bridge in the distance.", credit: unsplash("Charlie Foster", "https://unsplash.com/photos/A88emaZe7d8") },
  { ...base, src: "/work/photo-analog/analog-04.jpg", frame: "4", stock: "Gold 200", title: "Two Jaguars", year: 2022, favourite: true, link: "#", alt: "Two old Jaguar saloon cars, one weathered, parked in front of yellow garage doors.", credit: unsplash("Dietmar Becker", "https://unsplash.com/photos/8Zt0xOOK4nI") },
  { ...base, src: "/work/photo-analog/analog-05.jpg", frame: "5", stock: "HP5 pushed", title: "Kombi", year: 2021, link: "#", alt: "A grey Volkswagen camper van parked among other cars on a city street.", credit: unsplash("müllermarc", "https://unsplash.com/photos/k7bQqdUf954") },
  { ...base, src: "/work/photo-analog/analog-06.jpg", frame: "6", stock: "Ektar 100", title: "Orchard", year: 2021, link: "#", alt: "Bare branching trees over a path towards a red barn in late afternoon light.", credit: unsplash("Jennifer Langley", "https://unsplash.com/photos/vIqxsp0_p1g") },
  { ...base, src: "/work/photo-analog/analog-07.jpg", frame: "7", stock: "Ektar 100", title: "The cove", year: 2024, favourite: true, link: "#", alt: "A deep blue sea inlet between steep green cliffs, seen from above.", credit: unsplash("Paweł Wojciechowski", "https://unsplash.com/photos/QYAojSRu82c") },
  { ...base, src: "/work/photo-analog/analog-08.jpg", frame: "8", stock: "Portra 800", title: "Rush hour", year: 2024, link: "#", alt: "A traveller with a backpack in a crowded street full of scooters and buses.", credit: unsplash("Steven Lewis", "https://unsplash.com/photos/r4He4Btlsro") },
  { ...base, src: "/work/photo-analog/analog-09.jpg", frame: "9", stock: "Portra 800", title: "Balconies", year: 2024, link: "#", alt: "A narrow street lined with iron balconies, looking down onto a crowd far below.", credit: unsplash("Oscar Nilsson", "https://unsplash.com/photos/2aWEwBGSqR8") },
  { ...base, src: "/work/photo-analog/analog-10.jpg", frame: "10", stock: "Superia 400", title: "Tram 28", year: 2025, favourite: true, link: "#", alt: "Two yellow trams passing on a steep, sunlit street of old houses.", credit: unsplash("POR7O", "https://unsplash.com/photos/mS1pAG_bi5Y") },
  { ...base, src: "/work/photo-analog/analog-11.jpg", frame: "11", stock: "Superia 400", title: "Yellow shop", year: 2025, link: "#", alt: "A man sitting in the doorway of a yellow shopfront, a bicycle leaning outside.", credit: unsplash("Thong Vo", "https://unsplash.com/photos/ZLmSzOPoUno") },
  { ...base, src: "/work/photo-analog/analog-12.jpg", frame: "12", stock: "Superia 400", title: "Farmer boy", year: 2025, link: "#", alt: "The chrome grille and rounded wing of a dark vintage car with a custom number plate.", credit: unsplash("Gabe Rodriguez", "https://unsplash.com/photos/eLUegVAjN7s") },
];
