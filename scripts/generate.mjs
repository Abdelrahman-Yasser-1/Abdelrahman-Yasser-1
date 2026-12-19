#!/usr/bin/env node
// Builds the whole profile README from profile.json.
//
//   profile.json ──► one renderer per section "type" (scripts/types/<type>.mjs)
//                ──► assets/<id>.svg + assets/mobile/<id>.svg, and README.md
//
// To add a section: add an entry to "sections" in profile.json using an existing type.
// To add a new kind of section: add scripts/types/<name>.mjs exporting
//   { numbered, required: [...], render(section, ctx) => README markup }
// No dependencies: run with `node scripts/generate.mjs`.

import { readFileSync, writeFileSync, existsSync, unlinkSync, readdirSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { esc } from './lib/svg.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const MANIFEST = join(ASSETS, '.generated.json');

const fail = (msg) => { console.error(`profile.json: ${msg}`); process.exit(1); };

let cfg;
try { cfg = JSON.parse(readFileSync(join(ROOT, 'profile.json'), 'utf8')); }
catch (e) { fail(`could not be read as JSON (${e.message})`); }

// Load every renderer in scripts/types.
const TYPES = {};
const typesDir = join(dirname(fileURLToPath(import.meta.url)), 'types');
for (const f of readdirSync(typesDir).filter((f) => f.endsWith('.mjs'))) {
  TYPES[f.replace(/\.mjs$/, '')] = (await import(pathToFileURL(join(typesDir, f)).href)).default;
}

// ---------- validate ----------
if (!cfg.user) fail('"user" (your GitHub username) is required');
if (!Array.isArray(cfg.sections)) fail('"sections" must be a list');
const seen = new Set();
cfg.sections.forEach((s, i) => {
  const where = `sections[${i}]${s.id ? ` ("${s.id}")` : ''}`;
  if (!s.id) fail(`${where} needs an "id"`);
  if (!/^[a-z0-9][a-z0-9-]*$/.test(s.id)) fail(`${where}: "id" may only use lowercase letters, digits and dashes`);
  if (seen.has(s.id)) fail(`${where}: the id "${s.id}" is used twice`);
  seen.add(s.id);
  if (!TYPES[s.type]) fail(`${where}: unknown type "${s.type}". Known types: ${Object.keys(TYPES).sort().join(', ')}`);
  for (const k of TYPES[s.type].required ?? []) if (s[k] === undefined) fail(`${where}: type "${s.type}" needs "${k}"`);
});

// ---------- render ----------
const visible = cfg.sections.filter((s) => s.show !== false);
const written = new Map(); // relative path -> svg text
const warnings = [];
let n = 0;

const blocks = visible.map((sec) => {
  const type = TYPES[sec.type];
  const num = type.numbered ? String(++n).padStart(2, '0') : null;
  const ctx = {
    num,
    user: cfg.user,
    accent: cfg.theme?.accent ?? '#80c3ff',
    warn: (msg) => warnings.push(`${sec.id}: ${msg}`),
    // Draws a desktop + mobile pair and returns the <picture> markup for it.
    art(name, draw, alt, href) {
      for (const [dir, m] of [['', false], ['mobile/', true]]) written.set(`${dir}${name}.svg`, draw(m));
      const pic = `<picture>
  <source media="(max-width: 700px)" srcset="./assets/mobile/${name}.svg"/>
  <img src="./assets/${name}.svg" width="100%" alt="${esc(alt)}"/>
</picture>`;
      return href ? `<a href="${esc(href)}">\n${pic}\n</a>` : pic;
    },
  };
  const md = type.render(sec, ctx);
  return (num ? `<a id="${sec.id}"></a>\n\n` : '') + md;
});

// ---------- write ----------
mkdirSync(join(ASSETS, 'mobile'), { recursive: true });
const previous = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : [];
for (const f of previous) if (!written.has(f) && existsSync(join(ASSETS, f))) unlinkSync(join(ASSETS, f));
for (const [f, svg] of written) {
  const p = join(ASSETS, f);
  if (!existsSync(p) || readFileSync(p, 'utf8') !== svg) writeFileSync(p, svg);
}
writeFileSync(MANIFEST, JSON.stringify([...written.keys()].sort(), null, 2) + '\n');

const readme = `<!--
  GENERATED FILE: edit profile.json, then run \`node scripts/generate.mjs\`
  (or just push: the "Generate profile" workflow runs it for you).
  Palette: void #070708 · abyss #0c0c0e · carbon #121214 · bone #f2f2f3 · fog #8f8f96
  · mist #5d5d63 · silver #e9e9ec · accent ${cfg.theme?.accent ?? '#80c3ff'}
  Artwork: ./assets (desktop, 1200px) and ./assets/mobile (phones, 600px), switched at 700px.
-->

<div align="center">

${blocks.join('\n\n')}

</div>
`;
writeFileSync(join(ROOT, 'README.md'), readme);

for (const w of warnings) console.warn(`warning: ${w}`);
console.log(`Generated ${visible.length} sections (${cfg.sections.length - visible.length} hidden), ${written.size} images.`);
console.log(visible.map((s) => `${s.id}`).join(' → '));
