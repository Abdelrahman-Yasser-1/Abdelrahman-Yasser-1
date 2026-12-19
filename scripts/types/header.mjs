// Hero banner: status pill, greeting, name in chrome, tagline, chips, sparkles.
import { C, esc, wrap, panel, pillRows } from '../lib/svg.mjs';

const STAR = 'M0 -48 C2 -14 14 -2 48 0 C14 2 2 14 0 48 C-2 14 -14 2 -48 0 C-14 -2 -2 -14 0 -48Z';
const defs = (w, h) => `
    <radialGradient id="light" cx="0.45" cy="0" r="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.10"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#ffffff" fill-opacity="0.08"/></pattern>
    <linearGradient id="dotFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.75" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <mask id="dotMask"><rect width="${w}" height="${h}" fill="url(#dotFade)"/></mask>
    <linearGradient id="chrome" x1="0" y1="0" x2="1" y2="0.35"><stop offset="0" stop-color="#8d8d94"/><stop offset="0.22" stop-color="#ffffff"/><stop offset="0.4" stop-color="#b9b9c0"/><stop offset="0.55" stop-color="#ffffff"/><stop offset="0.78" stop-color="#c9c9cf"/><stop offset="1" stop-color="#f6f6f8"/></linearGradient>
    <linearGradient id="edge" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.42" stop-color="#7b7b82"/><stop offset="0.58" stop-color="#f4f4f6"/><stop offset="1" stop-color="#3b3b40"/></linearGradient>
    <linearGradient id="line" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0.5"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>
    <path id="star" d="${STAR}"/>`;

const star = (x, y, s, sw, d) => `  <g transform="translate(${x} ${y}) scale(${s})"><use href="#star" class="float" style="animation-delay:${d}s" fill="#ffffff" fill-opacity="0.06" stroke="url(#edge)" stroke-width="${sw}"/></g>`;

function draw(sec, m) {
  const w = m ? 600 : 1200, h = m ? 500 : 390, x = m ? 32 : 56;
  const stars = m ? [star(498, 140, 0.95, 2.74, 0), star(560, 252, 0.36, 7.22, -2.5)]
                  : [star(1060, 118, 1.15, 2.26, 0), star(1148, 262, 0.45, 5.78, -2.5), star(968, 318, 0.32, 8.12, -4.5)];
  const sf = m ? 17 : 14, sh = m ? 41 : 34;
  const status = sec.status
    ? pillRows([{ text: sec.status, live: true }], { x, y: m ? 32 : 44, maxX: w, f: sf, h: sh, ls: 0, padX: 20, cls: 'sans', fill: '#ffffff', fillOpacity: 0.05, strokeOpacity: 0.12, liveR: 4 }).svg
    : '';
  const nameLines = m ? String(sec.name).split(' ') : [sec.name];
  const name = nameLines.map((l, i) => `  <text x="${x - 4}" y="${m ? 252 + i * 70 : 230}" class="hero" font-size="${m ? 70 : 92}" letter-spacing="${m ? -2.5 : -3}" fill="url(#chrome)">${esc(l)}</text>`).join('\n');
  const tagY = m ? 252 + (nameLines.length - 1) * 70 + 46 : 282;
  const tag = (m ? wrap(sec.tagline, 40) : [sec.tagline]).map((l, i) => `  <text x="${x}" y="${tagY + i * 28}" class="sans" font-size="${m ? 21 : 20}" fill="${C.ink}">${esc(l)}</text>`).join('\n');
  const chipY = m ? tagY + (m ? wrap(sec.tagline, 40).length - 1 : 0) * 28 + 28 : 312;
  const chips = pillRows(sec.chips ?? [], { x, y: chipY, maxX: w - x, f: m ? 16 : 13, h: m ? 35 : 29, ls: 0, padX: m ? 14 : 12, gap: 8, cls: 'sans', fill: '#ffffff', fillOpacity: 0.035, color: C.ink }).svg;
  const body = `  <rect width="${w}" height="${h}" fill="url(#dots)" mask="url(#dotMask)"/>
  <rect width="${w}" height="${h}" fill="url(#light)"/>
${stars.join('\n')}
  <g class="rise">
${status}  </g>
  <g class="rise" style="animation-delay:.1s"><text x="${x}" y="${m ? 178 : 140}" class="light" font-size="${m ? 30 : 28}" fill="${C.fog}">${esc(sec.greeting ?? '')}</text></g>
  <g class="rise" style="animation-delay:.2s">
${name}
  </g>
  <g class="rise" style="animation-delay:.35s">
${tag}
  </g>
  <g class="rise" style="animation-delay:.5s">
${chips}  </g>
  <rect x="0" y="${h - 2}" width="${w}" height="2" fill="url(#line)"/>`;
  return panel({ w, h, label: `${sec.name}: ${sec.tagline}`, body, bg: C.void, grid: false, glow: false, defs: defs(w, h) });
}

export default {
  numbered: false,
  required: ['name', 'tagline'],
  render(sec, ctx) {
    return ctx.art(sec.id, (m) => draw(sec, m), `${sec.name}: ${sec.tagline}${sec.status ? ` ${sec.status}.` : ''}`, sec.href);
  },
};
