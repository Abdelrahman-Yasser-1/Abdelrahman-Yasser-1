#!/usr/bin/env node
// Builds the config-driven parts of the profile README from profile.json:
//   - assets/projects-head.svg, assets/project-<repo>.svg, assets/projects-all.svg
//   - assets/experience.svg
//   - (each with a 600px twin in assets/mobile/)
//   - the README blocks between <!-- generated:<id>:start/end --> markers
//   - the "(NN)" section numbers inside every section's artwork
// No dependencies: run with `node scripts/generate.mjs`.

import { readFileSync, writeFileSync, existsSync, unlinkSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = join(ROOT, 'assets');
const cfg = JSON.parse(readFileSync(join(ROOT, 'profile.json'), 'utf8'));
const ACCENT = cfg.theme?.accent ?? '#80c3ff';
const USER = 'Abdelrahman-Yasser-1';

// Palette, matching the comment at the top of README.md.
const C = { abyss: '#0c0c0e', carbon: '#121214', bone: '#f2f2f3', fog: '#8f8f96', mist: '#5d5d63', silver: '#e9e9ec', soft: '#b4b4bb' };

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Rough advance widths: there is no font metrics API in an <img> SVG, so estimate.
const monoW = (s, size, ls = 0) => [...s].length * (size * 0.6 + ls);
const sansW = (s, size) => [...s].length * size * 0.52;

function wrap(text, maxChars) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if ((line + ' ' + word).trim().length > maxChars && line) { lines.push(line); line = word; }
    else line = (line + ' ' + word).trim();
  }
  if (line) lines.push(line);
  return lines;
}

function defs(w, h, rx = 20) {
  return `<defs>
    <style>
    .mono { font-family: 'Geist Mono', 'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace; }
    .display { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 700; }
    .serif { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 500; }
    .sans { font-family: 'Geist', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; }
    .rise { animation: rise 1s cubic-bezier(0.16,1,0.3,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
    .blink { animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0 } }
    @media (prefers-reduced-motion: reduce) { .rise, .blink { animation: none } }
    </style>
    <radialGradient id="gv" cx="0" cy="0" r="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.052"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gi" cx="1" cy="1" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.027"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#ffffff" fill-opacity="0.07"/></pattern>
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="${rx}"/></clipPath>
  </defs>`;
}

const svg = (w, h, label, body, { bg = C.abyss, grid = true } = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  ${defs(w, h)}
  <g clip-path="url(#frame)">
    <rect width="${w}" height="${h}" fill="${bg}"/>
    ${grid ? `<rect width="${w}" height="${h}" fill="url(#grid)"/>` : ''}
    <rect width="${w}" height="${h}" fill="url(#gv)"/>
    <rect width="${w}" height="${h}" fill="url(#gi)"/>
${body}
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
</svg>
`;

// Section heading, same geometry as the hand-made sections: "(NN) —— LABEL" then a two-tone title.
function heading(m, num, sec) {
  const d = m ? { x: 36, y: 52, f: 17, ls: 3, lx: 94, tx: 138, hy: 106, hf: 40, tf: 44, hx: 34 }
              : { x: 56, y: 72, f: 13, ls: 3.2, lx: 100, tx: 144, hy: 148, hf: 56, tf: 60, hx: 54 };
  return `    <g class="rise">
    <text x="${d.x}" y="${d.y}" class="mono" font-size="${d.f}" letter-spacing="${d.ls}" fill="${C.silver}">(${num})</text>
    <line x1="${d.lx}" y1="${d.y - (m ? 6.1 : 4.7)}" x2="${d.lx + 32}" y2="${d.y - (m ? 6.1 : 4.7)}" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="${d.tx}" y="${d.y}" class="mono" font-size="${d.f}" letter-spacing="${d.ls}" fill="${C.fog}">${esc(sec.label)}</text>
  </g>
  <g class="rise" style="animation-delay:.12s">
    <text x="${d.hx}" y="${d.hy}" class="display" font-size="${d.hf}" letter-spacing="-2" fill="${C.bone}">${esc(sec.title)}<tspan class="serif" font-size="${d.tf}" letter-spacing="0" fill="${C.fog}">${esc(sec.titleTail)}</tspan></text>
  </g>`;
}

// A fake terminal window showing the preview lines. "left|right" puts right in a column.
function terminal(x, y, w, h, lines, f) {
  const lh = f * 1.75;
  let out = `    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.abyss}" stroke="#ffffff" stroke-opacity="0.08"/>
    <line x1="${x}" y1="${y + 30}" x2="${x + w}" y2="${y + 30}" stroke="#ffffff" stroke-opacity="0.06"/>
    ${[0, 1, 2].map((i) => `<circle cx="${x + 18 + i * 15}" cy="${y + 15}" r="4" fill="#ffffff" fill-opacity="${0.16 - i * 0.04}"/>`).join('')}\n`;
  lines.slice(0, 4).forEach((line, i) => {
    const ty = y + 30 + 26 + i * lh;
    const [left, right] = line.split('|');
    if (i === 0 && left.startsWith('❯')) {
      out += `    <text x="${x + 18}" y="${ty}" class="mono" font-size="${f}" fill="${ACCENT}">❯<tspan fill="${C.bone}">${esc(left.slice(1))}</tspan><tspan class="blink" fill="${C.soft}"> _</tspan></text>\n`;
    } else {
      out += `    <text x="${x + 18}" y="${ty}" class="mono" font-size="${f}" fill="${C.soft}">${esc(left)}</text>\n`;
    }
    if (right) out += `    <text x="${x + w - 18}" y="${ty}" class="mono" font-size="${f}" fill="${right.trim() === '✓' ? ACCENT : C.fog}" text-anchor="end">${esc(right)}</text>\n`;
  });
  return out;
}

function chips(x, y, list, f, maxX) {
  let cx = x, out = '';
  for (const c of list) {
    const w = monoW(c, f, 0.4) + 24;
    if (cx + w > maxX) break;
    out += `    <rect x="${cx}" y="${y}" width="${w}" height="${f + 16}" rx="${(f + 16) / 2}" fill="none" stroke="#ffffff" stroke-opacity="0.14"/>
    <text x="${cx + 12}" y="${y + f + 4}" class="mono" font-size="${f}" letter-spacing="0.4" fill="${C.soft}">${esc(c)}</text>\n`;
    cx += w + 8;
  }
  return out;
}

function statusPill(xRight, y, text, f) {
  if (!text) return '';
  const w = monoW(text, f, 0.6) + 26;
  return `    <rect x="${xRight - w}" y="${y}" width="${w}" height="${f + 14}" rx="${(f + 14) / 2}" fill="${ACCENT}" fill-opacity="0.1" stroke="${ACCENT}" stroke-opacity="0.55"/>
    <text x="${xRight - w + 13}" y="${y + f + 3}" class="mono" font-size="${f}" letter-spacing="0.6" fill="${ACCENT}">${esc(text)}</text>\n`;
}

function projectCard(p, m) {
  const label = `${p.title}: ${p.blurb} Built with ${p.chips.join(', ')}.${p.status ? ` ${p.status}.` : ''}`;
  if (!m) {
    const W = 1200, H = 220, tx = 468, right = W - 40;
    const lines = wrap(p.blurb, 84).slice(0, 3);
    const body = terminal(24, 24, 408, H - 48, p.preview, 14)
      + `    <text x="${tx}" y="68" class="display" font-size="30" letter-spacing="-1" fill="${C.bone}">${esc(p.title)}</text>\n`
      + statusPill(right - 40, 44, p.status, 12)
      + `    <text x="${right}" y="68" class="sans" font-size="24" fill="${C.silver}" text-anchor="end">↗</text>\n`
      + lines.map((l, i) => `    <text x="${tx}" y="${104 + i * 25}" class="sans" font-size="17" fill="${C.fog}">${esc(l)}</text>`).join('\n') + '\n'
      + chips(tx, 166, p.chips, 12, right);
    return svg(W, H, label, body, { bg: C.carbon, grid: false });
  }
  const W = 600, tx = 32, right = W - 32;
  const lines = wrap(p.blurb, 54).slice(0, 4);
  const termH = 170, ty = 24 + termH + 52;
  const blurbY = ty + 40;
  const chipY = blurbY + lines.length * 28 + 6;
  const H = chipY + 30 + 32;
  const body = terminal(24, 24, W - 48, termH, p.preview, 17)
    + `    <text x="${tx}" y="${ty}" class="display" font-size="32" letter-spacing="-1" fill="${C.bone}">${esc(p.title)}</text>\n`
    + `    <text x="${right}" y="${ty}" class="sans" font-size="26" fill="${C.silver}" text-anchor="end">↗</text>\n`
    + (p.status ? statusPill(right - 40, ty - 28, p.status, 14) : '')
    + lines.map((l, i) => `    <text x="${tx}" y="${blurbY + i * 28}" class="sans" font-size="20" fill="${C.fog}">${esc(l)}</text>`).join('\n') + '\n'
    + chips(tx, chipY, p.chips, 14, right);
  return svg(W, H, label, body, { bg: C.carbon, grid: false });
}

function sectionHead(num, sec, m) {
  const W = m ? 600 : 1200, H = m ? 136 : 186;
  return svg(W, H, `${sec.label}: ${sec.title}${sec.titleTail}`, heading(m, num, sec));
}

function allReposRow(m) {
  const W = m ? 600 : 1200, H = m ? 84 : 72;
  const body = `    <text x="${m ? 32 : 40}" y="${H / 2 + 7}" class="sans" font-size="${m ? 20 : 18}" fill="${C.fog}">Browse all repositories</text>
    <text x="${W - (m ? 32 : 40)}" y="${H / 2 + 8}" class="sans" font-size="${m ? 24 : 22}" fill="${C.silver}" text-anchor="end">↗</text>`;
  return svg(W, H, 'Browse all repositories', body, { bg: C.carbon, grid: false });
}

function experienceSvg(num, sec, items, m) {
  const W = m ? 600 : 1200;
  const pad = m ? 42 : 62, cardW = W - pad * 2;
  const perLine = m ? 52 : 120, tf = m ? 26 : 24, bf = m ? 19 : 17, lh = m ? 28 : 26;
  let y = m ? 148 : 194, body = heading(m, num, sec) + '\n';
  items.forEach((it, i) => {
    const lines = wrap(it.body, perLine);
    const h = 40 + tf + 18 + lines.length * lh + 14;
    body += `  <g class="rise" style="animation-delay:${(0.07 * i).toFixed(2)}s">
    <rect x="${pad}" y="${y}" width="${cardW}" height="${h}" rx="14" fill="${C.carbon}" fill-opacity="0.75" stroke="#ffffff" stroke-opacity="0.07"/>
    <rect x="${pad}" y="${y + 22}" width="3" height="${tf + 6}" rx="1.5" fill="${ACCENT}"/>
    <text x="${pad + 24}" y="${y + 24 + tf}" class="display" font-size="${tf}" letter-spacing="-0.6" fill="${C.bone}">${esc(it.title)}</text>
${lines.map((l, j) => `    <text x="${pad + 24}" y="${y + 24 + tf + 16 + (j + 1) * lh - 6}" class="sans" font-size="${bf}" fill="${C.fog}">${esc(l)}</text>`).join('\n')}
  </g>\n`;
    y += h + 12;
  });
  const H = y + (m ? 30 : 44);
  return svg(W, H, `${sec.label}: ${items.map((i) => `${i.title}. ${i.body}`).join(' ')}`, body);
}

// ---------- write assets ----------
const out = {};
const put = (name, content) => { out[name] = content; };

// Section numbers: count visible sections in order.
const numbers = {};
let n = 0;
for (const s of cfg.sections) if (s.static || s.show) numbers[s.id] = String(++n).padStart(2, '0');

const projects = cfg.projects.filter((p) => p.show);
const experience = cfg.experience.filter((e) => e.show);
const projSec = cfg.sections.find((s) => s.id === 'projects');
const expSec = cfg.sections.find((s) => s.id === 'experience');

const pic = (file, alt, href) => {
  const inner = `<picture>
  <source media="(max-width: 700px)" srcset="./assets/mobile/${file}"/>
  <img src="./assets/${file}" width="100%" alt="${esc(alt)}"/>
</picture>`;
  return href ? `<a href="${href}">\n${inner}\n</a>` : inner;
};

let projBlock = '', expBlock = '';
if (projSec.show && projects.length) {
  put('projects-head.svg', sectionHead(numbers.projects, projSec, false));
  put('mobile/projects-head.svg', sectionHead(numbers.projects, projSec, true));
  const parts = [`<a id="projects"></a>\n`, pic('projects-head.svg', `${projSec.title}${projSec.titleTail}`)];
  for (const p of projects) {
    const f = `project-${p.repo.toLowerCase()}.svg`;
    put(f, projectCard(p, false));
    put(`mobile/${f}`, projectCard(p, true));
    parts.push(pic(f, `${p.title}: ${p.blurb}`, p.url ?? `https://github.com/${USER}/${p.repo}`));
  }
  if (cfg.allReposLink) {
    put('projects-all.svg', allReposRow(false));
    put('mobile/projects-all.svg', allReposRow(true));
    parts.push(pic('projects-all.svg', 'Browse all repositories', `https://github.com/${USER}?tab=repositories`));
  }
  projBlock = parts.join('\n\n');
}
if (expSec.show && experience.length) {
  put('experience.svg', experienceSvg(numbers.experience, expSec, experience, false));
  put('mobile/experience.svg', experienceSvg(numbers.experience, expSec, experience, true));
  expBlock = `<a id="experience"></a>\n\n` + pic('experience.svg', `${expSec.title}${expSec.titleTail}: ` + experience.map((e) => `${e.title}. ${e.body}`).join(' '));
}

// Remove generated files that are no longer wanted (hidden projects, hidden sections).
for (const dir of ['', 'mobile/']) {
  for (const f of readdirSync(join(ASSETS, dir))) {
    if (/^(project-.*|projects-head|projects-all|experience)\.svg$/.test(f) && !out[dir + f]) unlinkSync(join(ASSETS, dir, f));
  }
}
for (const [name, content] of Object.entries(out)) writeFileSync(join(ASSETS, name), content);

// Renumber the hand-made section artwork: the first "(NN)" in each file is its heading.
for (const s of cfg.sections.filter((s) => s.static)) {
  for (const dir of ['', 'mobile/']) {
    const f = join(ASSETS, dir, `${s.id}.svg`);
    if (!existsSync(f)) continue;
    const src = readFileSync(f, 'utf8');
    const next = src.replace(/>\(\d{2}\)<\/text>/, `>(${numbers[s.id]})</text>`);
    if (next !== src) writeFileSync(f, next);
  }
}

// README blocks.
const readmePath = join(ROOT, 'README.md');
let readme = readFileSync(readmePath, 'utf8');
for (const [id, block] of [['projects', projBlock], ['experience', expBlock]]) {
  const re = new RegExp(`(<!-- generated:${id}:start -->)[\\s\\S]*?(<!-- generated:${id}:end -->)`);
  if (!re.test(readme)) throw new Error(`README.md is missing the generated:${id} markers`);
  readme = readme.replace(re, `$1\n${block ? `\n${block}\n\n` : ''}$2`);
}
writeFileSync(readmePath, readme);

console.log(`Sections: ${Object.entries(numbers).map(([k, v]) => `${v} ${k}`).join(', ')}`);
console.log(`Projects: ${projects.map((p) => p.repo).join(', ') || 'hidden'}; experience: ${expBlock ? experience.length + ' items' : 'hidden'}`);
