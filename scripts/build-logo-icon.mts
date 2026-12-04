/**
 * Writes app/icon.svg: the Riso Snap logo frozen at its rest pose, with the ink layer over the
 * first palette pair (red + green). Run after changing lib/logo.ts or the A24 tokens:
 *
 *   pnpm logo:icon
 */
import { readFileSync, writeFileSync } from "node:fs";
import { CROP, ERX, ERY, REST_EYE_L, REST_EYE_R, REST_ROOT, REST_TILDE, RISO_A, RISO_B } from "../lib/logo.ts";

const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
const token = (name: string) => css.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1] ?? "#000000";
const red = token("--a24-red");
const green = token("--a24-green");
const ink = "#161514";
const bone = "#f2f0ea";

const layer = (fill: string, dx: number, dy: number, sw: number) =>
  `fill="${fill}" stroke="${sw ? fill : "none"}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke" transform="translate(${dx} ${dy})"`;
const copies = (ref: string) =>
  [
    `<use href="#${ref}" ${layer(red, RISO_A.dx, RISO_A.dy, RISO_A.sw)}/>`,
    `<use href="#${ref}" ${layer(green, RISO_B.dx, RISO_B.dy, RISO_B.sw)}/>`,
    `<use href="#${ref}" ${layer(ink, 0, 0, 0)}/>`,
  ].join("");

// square canvas centred on the crop, with a little margin
const side = Math.max(CROP.w, CROP.h) + 76;
const x0 = CROP.x + CROP.w / 2 - side / 2;
const y0 = CROP.y + CROP.h / 2 - side / 2;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${side} ${side}">
<defs><path id="T" d="${REST_TILDE}"/><ellipse id="E" rx="${ERX}" ry="${ERY}"/></defs>
<rect x="${x0}" y="${y0}" width="${side}" height="${side}" rx="${side * 0.22}" fill="${bone}"/>
<g transform="${REST_ROOT}">${copies("T")}<g transform="${REST_EYE_L}">${copies("E")}</g><g transform="${REST_EYE_R}">${copies("E")}</g></g>
</svg>
`;
writeFileSync(new URL("../app/icon.svg", import.meta.url), svg);
console.log(`Wrote app/icon.svg (${svg.length} bytes) with ${red} / ${green}`);
