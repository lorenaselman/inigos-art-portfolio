/**
 * Builds the public CV at public/inigo-marcos-cv.pdf from content/cv.ts.
 *
 *   pnpm cv:pdf
 *
 * It reads only the public CV data (no References section, no phone numbers),
 * lays it out as a one-page A4 sheet and prints it with headless Chrome.
 * Set CHROME_PATH if Chrome is not in the default macOS / Linux location.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { aspiration, education, experience, interests, languages, programs, skills, university, type CvEntry } from "../content/cv.ts";
import { site } from "../content/site.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const entry = (e: CvEntry) => `
  <div class="entry">
    <div class="when">${esc(e.when)}</div>
    <div>
      <h3>${esc(e.title)}</h3>
      <p class="org">${esc(e.org)} · ${esc(e.place)}</p>
      ${e.points.length ? `<ul>${e.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>` : ""}
    </div>
  </div>`;

const list = (t: string, items: string[]) => `<section><h2>${t}</h2><ul class="plain">${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul></section>`;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<style>
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: "Times New Roman", Times, "Liberation Serif", serif; color: #111111; background: #ffffff; font-size: 9.4pt; line-height: 1.36; }
  .mast { display: flex; justify-content: space-between; align-items: flex-end; padding: 2mm 0 4mm; }
  .mast h1 { font-weight: 400; font-size: 30pt; line-height: 1; margin: 0; white-space: nowrap; text-transform: uppercase; letter-spacing: .06em; }
  .mast .meta { text-align: right; font-style: italic; font-size: 9.5pt; color: #6f6f6b; line-height: 1.5; }
  .lede { font-size: 10.2pt; font-style: italic; margin: 4mm 0 2mm; }
  .grid { display: grid; grid-template-columns: 1fr 56mm; gap: 8mm; margin-top: 4mm; }
  .side { padding-left: 2mm; }
  h2 { font-weight: 400; font-size: 9pt; text-transform: uppercase; letter-spacing: .16em; color: #6f6f6b; margin: 6mm 0 2.5mm; }
  main > section:first-child h2, aside > section:first-child h2 { margin-top: 0; }
  .entry { display: grid; grid-template-columns: 26mm 1fr; gap: 4mm; margin-bottom: 3.2mm; break-inside: avoid; }
  .when { font-style: italic; color: #6f6f6b; }
  h3 { font-size: 10.5pt; font-weight: 400; margin: 0; }
  .org { font-style: italic; font-size: 9pt; color: #6f6f6b; margin: .6mm 0 0; }
  ul { margin: 1.2mm 0 0; padding-left: 4mm; }
  li { margin: .4mm 0; }
  ul.plain { list-style: none; padding: 0; }
  .foot { margin-top: 8mm; font-style: italic; font-size: 9pt; color: #6f6f6b; display: flex; justify-content: space-between; }
</style></head><body>
  <header class="mast">
    <h1>${esc(site.fullName)}</h1>
    <div class="meta">${esc(site.tagline)}<br>${esc(site.email)}</div>
  </header>
  <p class="lede">${esc(aspiration.paragraphs[1])}</p>
  <div class="grid">
    <main>
      <section><h2>Experience</h2>${experience.map(entry).join("")}</section>
      <section><h2>University projects and thesis</h2>${university.map(entry).join("")}</section>
    </main>
    <aside class="side">
      <section><h2>Education</h2>${education.map((e) => `<p style="margin:0 0 2.4mm"><b style="font-weight:400">${esc(e.title)}</b><br><span class="org">${esc(e.org)} · ${esc(e.place)} · ${esc(e.when)}</span></p>`).join("")}</section>
      ${list("Programs", programs)}
      ${list("Skills", skills)}
      ${list("Languages", languages.map((l) => `${l.name}: ${l.level}`))}
      ${list("Interests", interests)}
    </aside>
  </div>
  <div class="foot"><span>${esc(site.email)}</span><span>References available on request</span></div>
  <script>document.fonts.ready.then(()=>document.body.dataset.done=1)</script>
</body></html>`;

// guard: never ship anything that looks like a phone number
if (/\+?\d[\d\s]{8,}\d/.test(html.replace(/\d{4}[–-]\d{4}/g, ""))) {
  throw new Error("The CV HTML contains something that looks like a phone number. Remove it from content/cv.ts.");
}

const chrome =
  process.env.CHROME_PATH ??
  ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find(existsSync);
if (!chrome) throw new Error("Chrome not found. Set CHROME_PATH.");

const dir = mkdtempSync(join(tmpdir(), "cvpdf-"));
const file = join(dir, "cv.html");
writeFileSync(file, html);
const port = 9400 + Math.floor(Math.random() * 400);
const proc = spawn(chrome, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${dir}`, "about:blank"], { stdio: "ignore" });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

try {
  let tabs: { type: string; webSocketDebuggerUrl: string }[] = [];
  for (let i = 0; i < 60 && !tabs.length; i++) {
    try {
      tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    } catch {
      await sleep(200);
    }
  }
  const ws = new WebSocket(tabs.find((t) => t.type === "page")!.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  type Result = { data?: string; result?: { value?: unknown } } | undefined;
  const pending = new Map<number, (v: Result) => void>();
  ws.onmessage = (e) => {
    const m = JSON.parse(String(e.data));
    pending.get(m.id)?.(m.result);
    pending.delete(m.id);
  };
  const send = (method: string, params = {}) =>
    new Promise<Result>((r) => {
      const i = ++id;
      pending.set(i, r);
      ws.send(JSON.stringify({ id: i, method, params }));
    });
  await send("Page.enable");
  await send("Page.navigate", { url: `file://${file}` });
  for (let i = 0; i < 100; i++) {
    const r = await send("Runtime.evaluate", { expression: "document.body && document.body.dataset.done", returnByValue: true });
    if (r?.result?.value) break;
    await sleep(150);
  }
  const pdf = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true });
  const out = join(process.cwd(), "public", site.cvPdf.replace(/^\//, ""));
  writeFileSync(out, Buffer.from(pdf?.data ?? "", "base64"));
  console.log(`Wrote ${out}`);
  ws.close();
} finally {
  proc.kill();
}
