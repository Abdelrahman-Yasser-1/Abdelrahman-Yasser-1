// Shared drawing helpers for every section type. Geometry mirrors the original
// hand-made artwork: desktop files are 1200px wide, mobile files 600px.

export const C = {
  void: '#070708', abyss: '#0c0c0e', carbon: '#121214', bone: '#f2f2f3',
  fog: '#8f8f96', mist: '#5d5d63', silver: '#e9e9ec', soft: '#b4b4bb', ink: '#d6d6da', live: '#ff4d6d',
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');

// SVGs shown as <img> can't load web fonts, so widths are estimated. Mono is
// reliable (every glyph is 0.6em); size boxes around mono text only.
export const monoW = (s, size, ls = 0) => [...String(s)].length * (size * 0.6 + ls);
export const sansW = (s, size) => [...String(s)].length * size * 0.56;

// Word wrap by character count. Text that uses " · " as a separator breaks at
// the separators first, so "A · B · C" never splits inside a part.
export function wrap(text, maxChars) {
  const parts = String(text).includes(' · ') ? String(text).split(' · ') : null;
  if (parts && parts.every((p) => p.length <= maxChars)) {
    const lines = [];
    for (const p of parts) {
      const last = lines.length - 1;
      if (last >= 0 && (lines[last] + ' · ' + p).length <= maxChars) lines[last] += ' · ' + p;
      else lines.push(p);
    }
    return lines;
  }
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/)) {
    if (line && (line + ' ' + word).length > maxChars) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

export const STYLE = `
    .mono { font-family: 'Geist Mono', 'JetBrains Mono', 'SFMono-Regular', Menlo, Consolas, monospace; }
    .display { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 700; }
    .hero { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 800; }
    .serif { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 500; }
    .light { font-family: 'Poppins', 'Helvetica Neue', Helvetica, Arial, sans-serif; font-weight: 300; }
    .sans { font-family: 'Geist', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif; }
    .rise { animation: rise 1s cubic-bezier(0.16,1,0.3,1) both; }
    @keyframes rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
    .blink { animation: blink 1s steps(1) infinite; }
    @keyframes blink { 50% { opacity: 0 } }
    .pulse { transform-box: fill-box; transform-origin: center; animation: pulse 2.2s cubic-bezier(0.16,1,0.3,1) infinite; }
    @keyframes pulse { 0% { opacity: .6; transform: scale(1) } 80%, 100% { opacity: 0; transform: scale(2.6) } }
    .float { animation: float 7s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    @keyframes float { 50% { transform: translateY(-8px) rotate(-4deg) } }
    @media (prefers-reduced-motion: reduce) { .rise, .blink, .pulse, .float { animation: none } }`;

const BASE_DEFS = `
    <radialGradient id="gv" cx="0" cy="0" r="0.75"><stop offset="0" stop-color="#ffffff" stop-opacity="0.052"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <radialGradient id="gi" cx="1" cy="1" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.027"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1" fill="#ffffff" fill-opacity="0.07"/></pattern>
    <linearGradient id="signal" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff" stop-opacity="0"/><stop offset="0.5" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient>`;

// A framed panel: rounded clip, background, optional dot grid and corner glows, hairline border.
export function panel({ w, h, label, body, bg = C.abyss, grid = true, glow = true, defs = '' }) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
  <defs>
    <style>${STYLE}
    </style>${BASE_DEFS}${defs}
    <clipPath id="frame"><rect width="${w}" height="${h}" rx="20"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${w}" height="${h}" fill="${bg}"/>
    ${grid ? `<rect width="${w}" height="${h}" fill="url(#grid)"/>` : ''}
    ${glow ? `<rect width="${w}" height="${h}" fill="url(#gv)"/>
    <rect width="${w}" height="${h}" fill="url(#gi)"/>` : ''}
${body}
  </g>
  <rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="19.5" fill="none" stroke="#ffffff" stroke-opacity="0.08"/>
</svg>
`;
}

// Layout constants shared by sections with a heading.
export const L = {
  d: { w: 1200, pad: 56, x: 56, y: 72, f: 13, ls: 3.2, lx: 100, tx: 144, hy: 148, hf: 56, tf: 60, hx: 54, lineDy: 4.7 },
  m: { w: 600, pad: 36, x: 36, y: 52, f: 17, ls: 3, lx: 94, tx: 138, hy: 106, hf: 40, tf: 44, hx: 34, lineDy: 6.1 },
};

// "(NN) —— LABEL" then a two-tone title: "title" in white, "titleTail" in grey.
export function heading(m, num, { label, title, titleTail = '' }) {
  const d = m ? L.m : L.d;
  const kicker = num
    ? `<text x="${d.x}" y="${d.y}" class="mono" font-size="${d.f}" letter-spacing="${d.ls}" fill="${C.silver}">(${num})</text>
    <line x1="${d.lx}" y1="${d.y - d.lineDy}" x2="${d.lx + 32}" y2="${d.y - d.lineDy}" stroke="#ffffff" stroke-opacity="0.22"/>
    <text x="${d.tx}" y="${d.y}" class="mono" font-size="${d.f}" letter-spacing="${d.ls}" fill="${C.fog}">${esc(label ?? '')}</text>`
    : `<text x="${d.x}" y="${d.y}" class="mono" font-size="${d.f}" letter-spacing="${d.ls}" fill="${C.fog}">${esc(label ?? '')}</text>`;
  return `  <g class="rise">
    ${kicker}
  </g>
  <g class="rise" style="animation-delay:.12s">
    <text x="${d.hx}" y="${d.hy}" class="display" font-size="${d.hf}" letter-spacing="-2" fill="${C.bone}">${esc(title)}<tspan class="serif" font-size="${d.tf}" letter-spacing="0" fill="${C.fog}">${esc(titleTail)}</tspan></text>
  </g>`;
}

// Pills laid out left to right, wrapping onto new rows. Returns { svg, bottom }.
// Each item: string or { text, color, live }. `opts`: font size, height, gaps, styling.
export function pillRows(items, { x, y, maxX, f, h, ls = 0.4, padX, gap = 10, rowGap = 12, center = true, fill = C.carbon, fillOpacity = 0.9, strokeOpacity = 0.1, color = C.bone, cls = 'mono', liveColor = C.silver, liveR }) {
  let cx = x, cy = y, out = '';
  for (const raw of items) {
    const it = typeof raw === 'string' ? { text: raw } : raw;
    const dot = it.live ? (liveR ?? h * 0.14) * 2 + 10 : 0;
    const tw = cls === 'mono' ? monoW(it.text, f, ls) : sansW(it.text, f);
    const w = Math.round(tw + padX * 2 + dot);
    if (cx > x && cx + w > maxX) { cx = x; cy += h + rowGap; }
    const ty = (cy + h / 2 + f * 0.36).toFixed(1);
    out += `    <rect x="${cx}" y="${cy}" width="${w}" height="${h}" rx="${h / 2}" fill="${fill}" fill-opacity="${fillOpacity}" stroke="#ffffff" stroke-opacity="${strokeOpacity}"/>\n`;
    if (it.live) {
      const r = liveR ?? h * 0.14, ccx = (cx + padX * 0.6 + r).toFixed(1), ccy = (cy + h / 2).toFixed(1);
      out += `    <circle class="pulse" cx="${ccx}" cy="${ccy}" r="${r.toFixed(1)}" fill="${liveColor}"/><circle cx="${ccx}" cy="${ccy}" r="${r.toFixed(1)}" fill="${liveColor}"/>\n`;
    }
    out += center && !it.live
      ? `    <text x="${(cx + w / 2).toFixed(1)}" y="${ty}" class="${cls}" font-size="${f}" letter-spacing="${ls}" fill="${it.color ?? color}" text-anchor="middle">${esc(it.text)}</text>\n`
      : `    <text x="${(cx + padX * (it.live ? 0.6 : 1) + dot).toFixed(1)}" y="${ty}" class="${cls}" font-size="${f}" letter-spacing="${ls}" fill="${it.color ?? color}">${esc(it.text)}</text>\n`;
    cx += w + gap;
  }
  return { svg: out, bottom: cy + h };
}

// A small terminal window. Lines are "left" or "left|right"; a first line that
// starts with ❯ is drawn as a prompt in the accent colour.
export function terminal(x, y, w, h, lines, f, accent) {
  const lh = f * 1.75;
  let out = `    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.abyss}" stroke="#ffffff" stroke-opacity="0.08"/>
    <line x1="${x}" y1="${y + 30}" x2="${x + w}" y2="${y + 30}" stroke="#ffffff" stroke-opacity="0.06"/>
    ${[0, 1, 2].map((i) => `<circle cx="${x + 18 + i * 15}" cy="${y + 15}" r="4" fill="#ffffff" fill-opacity="${(0.16 - i * 0.04).toFixed(2)}"/>`).join('')}\n`;
  lines.slice(0, 4).forEach((line, i) => {
    const ty = (y + 56 + i * lh).toFixed(1);
    const [left, right] = line.split('|');
    out += i === 0 && left.startsWith('❯')
      ? `    <text x="${x + 18}" y="${ty}" class="mono" font-size="${f}" fill="${accent}">❯<tspan fill="${C.bone}">${esc(left.slice(1))}</tspan><tspan class="blink" fill="${C.soft}"> _</tspan></text>\n`
      : `    <text x="${x + 18}" y="${ty}" class="mono" font-size="${f}" fill="${C.soft}">${esc(left)}</text>\n`;
    if (right) out += `    <text x="${x + w - 18}" y="${ty}" class="mono" font-size="${f}" fill="${right.trim() === '✓' ? accent : C.fog}" text-anchor="end">${esc(right)}</text>\n`;
  });
  return out;
}

export const delay = (s) => `style="animation-delay:${s.toFixed(2)}s"`;
