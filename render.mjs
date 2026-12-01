#!/usr/bin/env node
// Render one event JSON into every social size with headless Chrome. No npm install needed.
//   node social-templates/render.mjs social-templates/examples/society-talk.json [--sizes ig-post,story] [--out dir]
// Output: <out>/<json-name>/<size>.png (+ a4.pdf)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { dirname, resolve, basename, join } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = dirname(fileURLToPath(import.meta.url));
export const SIZES = {
  "ig-post":  [1080, 1350], // Instagram / LinkedIn feed 4:5
  "square":   [1080, 1080], // Instagram square, Luma cover, WhatsApp
  "story":    [1080, 1920], // Instagram / WhatsApp story 9:16
  "linkedin": [1200, 627],  // LinkedIn / X link and event banner 1.91:1
  "a4":       [1240, 1754]  // A4 poster preview PNG; a4.pdf is printed alongside
};

// Minimal validator driven by schema.json, so the schema stays the single source of truth.
// Handles flat fields plus arrays of flat objects (speakers).
function check(obj, schema, at, errs) {
  for (const k of schema.required || []) if (obj[k] === undefined || obj[k] === "") errs.push(`missing "${at}${k}"`);
  for (const [k, v] of Object.entries(obj)) {
    const p = schema.properties[k], n = at + k;
    if (!p) { errs.push(`unknown field "${n}"`); continue; }
    if (p.enum && !p.enum.includes(v)) errs.push(`"${n}" must be one of ${p.enum.join(", ")}`);
    if (p.type === "boolean" && typeof v !== "boolean") errs.push(`"${n}" must be true/false`);
    if (p.type === "string" && typeof v !== "string") errs.push(`"${n}" must be text`);
    if (typeof v === "string" && p.maxLength && [...v].length > p.maxLength) errs.push(`"${n}" is ${[...v].length} chars, max ${p.maxLength}`);
    if (typeof v === "string" && p.minLength && [...v].length < p.minLength) errs.push(`"${n}" is too short`);
    if (typeof v === "string" && p.pattern && !new RegExp(p.pattern).test(v)) errs.push(`"${n}" has the wrong format`);
    if (p.type === "array") {
      if (!Array.isArray(v)) { errs.push(`"${n}" must be a list`); continue; }
      if (p.maxItems && v.length > p.maxItems) errs.push(`"${n}" has ${v.length} items, max ${p.maxItems}`);
      v.forEach((item, i) => check(item, p.items, `${n}[${i}].`, errs));
    }
  }
}
export function validate(data, schema = JSON.parse(readFileSync(join(HERE, "schema.json"), "utf8"))) {
  const errs = [];
  check(data, schema, "", errs);
  if (data.layout === "spotlight" && !data.speakers?.length) errs.push(`layout "spotlight" needs at least one entry in "speakers"`);
  if (!data.venue && !data.city && !data.online) errs.push(`set "venue", "city" or "online": true`);
  return errs;
}

// Speaker photos: remove the background with Apple Vision (cutout.swift, macOS only) so people stand
// naturally in the artwork. If that isn't possible, or "cutout": false, the layout shows a round portrait.
function prepareSpeakers(data, jsonPath, dir) {
  (data.speakers || []).forEach((s, i) => {
    if (!s.photo) return;
    const src = /^https?:/.test(s.photo) ? s.photo : resolve(dirname(jsonPath), s.photo);
    s.cut = false;
    if (s.cutout !== false && process.platform === "darwin" && !/^https?:/.test(src)) {
      const png = join(dir, "cutouts", `speaker-${i + 1}.png`);
      mkdirSync(dirname(png), { recursive: true });
      try { execFileSync("swift", [join(HERE, "cutout.swift"), src, png], { stdio: "pipe" }); s.photo = pathToFileURL(png).href; s.cut = true; return; }
      catch (e) { console.warn(`  ! ${s.name}: background removal failed (${String(e.stderr || e.message).trim()}), using a round portrait`); }
    }
    s.photo = /^https?:/.test(src) ? src : pathToFileURL(src).href;
  });
}

function chrome() {
  const c = [process.env.CHROME, "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"];
  const hit = c.find((p) => p && existsSync(p));
  if (!hit) throw new Error("Chrome not found. Set CHROME=/path/to/chrome");
  return hit;
}

export function render(jsonPath, { sizes = Object.keys(SIZES), out = join(HERE, "out") } = {}) {
  const data = JSON.parse(readFileSync(jsonPath, "utf8"));
  const errs = validate(data);
  if (errs.length) throw new Error(`${basename(jsonPath)}:\n  - ${errs.join("\n  - ")}`);
  if (data.photo && !/^https?:/.test(data.photo)) data.photo = pathToFileURL(resolve(dirname(jsonPath), data.photo)).href;

  const dir = join(out, basename(jsonPath, ".json"));
  mkdirSync(dir, { recursive: true });
  prepareSpeakers(data, jsonPath, dir);
  const tpl = readFileSync(join(HERE, "layouts", `${data.layout}.html`), "utf8");
  const safe = JSON.stringify(data).replace(/</g, "\\u003c");
  const page = join(HERE, "layouts", `.render-${process.pid}.html`);
  writeFileSync(page, tpl.replace("<!--POSTER_DATA-->", `<script>window.POSTER = ${safe};</script>`));
  const bin = chrome();
  const base = ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
    "--allow-file-access-from-files", "--virtual-time-budget=15000", "--run-all-compositor-stages-before-draw"];
  try {
    for (const s of sizes) {
      const [w, h] = SIZES[s] || (() => { throw new Error(`unknown size "${s}"`); })();
      execFileSync(bin, [...base, `--window-size=${w},${h}`, `--screenshot=${join(dir, s + ".png")}`, pathToFileURL(page).href], { stdio: "ignore" });
      if (s === "a4") execFileSync(bin, [...base, "--no-pdf-header-footer", `--print-to-pdf=${join(dir, "a4.pdf")}`, pathToFileURL(page).href], { stdio: "ignore" });
    }
    // preview.png: every size side by side, for a quick human review before posting.
    const shots = sizes.filter((s) => s !== "a4" || sizes.length === 1);
    const sheet = join(dir, ".preview.html");
    writeFileSync(sheet, `<body style="margin:0;padding:24px;background:#777;display:flex;gap:24px;align-items:flex-start">` +
      shots.map((s) => `<img src="${s}.png" style="height:${s === "linkedin" ? 320 : 640}px">`).join("") + "</body>");
    execFileSync(bin, [...base, `--window-size=${48 + shots.reduce((w, s) => w + 24 + Math.round(SIZES[s][0] * (s === "linkedin" ? 320 : 640) / SIZES[s][1]), 0)},688`, `--screenshot=${join(dir, "preview.png")}`, pathToFileURL(sheet).href], { stdio: "ignore" });
    rmSync(sheet, { force: true });
  } finally { rmSync(page, { force: true }); }
  return dir;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const opt = (n) => { const i = args.indexOf(n); return i < 0 ? undefined : args.splice(i, 2)[1]; };
  const sizes = opt("--sizes")?.split(","), out = opt("--out");
  if (!args.length) { console.error("usage: node render.mjs event.json [more.json] [--sizes ig-post,story] [--out dir]"); process.exit(2); }
  let failed = 0;
  for (const f of args) {
    try { console.log("✓", render(f, { sizes, out })); }
    catch (e) { failed++; console.error("✗", e.message); }
  }
  process.exit(failed ? 1 : 0);
}
