// Contact panel (intro + status pills) followed by one clickable row per link.
// { intro, pills: [{ text, live }], links: [{ label, value, href }] }
import { C, esc, wrap, panel, heading, delay, pillRows } from '../lib/svg.mjs';

function drawHead(sec, num, m) {
  const w = m ? 600 : 1200, x = m ? 36 : 56;
  let body = heading(m, num, sec) + '\n';
  const intro = wrap(sec.intro ?? '', m ? 44 : 110);
  intro.forEach((l, i) => { body += `  <text x="${x}" y="${(m ? 144 : 190) + i * (m ? 38 : 28)}" class="sans" font-size="${m ? 22 : 19}" fill="${C.fog}">${esc(l)}</text>\n`; });
  const top = (m ? 144 : 190) + (intro.length - 1) * (m ? 38 : 28) + (m ? 34 : 36);
  const pills = (sec.pills ?? []).map((p) => ({ text: String(p.text ?? p).toUpperCase(), live: p.live, color: p.live ? C.bone : C.fog }));
  const r = pillRows(pills, m
    ? { x, y: top, maxX: w - x, f: 16, h: 42, ls: 1, padX: 18, gap: 12, rowGap: 12, center: false, fill: C.carbon, fillOpacity: 0.85, strokeOpacity: 0.12, liveR: 5.8 }
    : { x, y: top, maxX: w - x, f: 13, h: 34, ls: 1, padX: 14, gap: 12, rowGap: 12, center: false, fill: C.carbon, fillOpacity: 0.85, strokeOpacity: 0.12, liveR: 4.7 });
  body += `  <g class="rise" ${delay(0.2)}>\n${r.svg}  </g>\n`;
  const h = Math.round((pills.length ? r.bottom : top - 20) + (m ? 36 : 56));
  return panel({ w, h, label: `${sec.title}${sec.titleTail ?? ''}. ${sec.intro ?? ''}`, body });
}

function drawRow(link, i, m) {
  const n = String(i + 1).padStart(2, '0');
  const body = m
    ? `  <text x="32" y="48" class="mono" font-size="16" letter-spacing="2.4" fill="${C.silver}">(${n})</text><text x="92" y="48" class="mono" font-size="16" letter-spacing="2.4" fill="${C.fog}">${esc(String(link.label).toUpperCase())}</text>
  <text x="32" y="94" class="sans" font-size="23" fill="${C.bone}">${esc(link.value)}</text>
  <text x="568" y="50" class="sans" font-size="26" fill="${C.silver}" text-anchor="end">↗</text>`
    : `  <text x="40" y="53" class="mono" font-size="13" letter-spacing="2.4" fill="${C.silver}">(${n})</text><text x="104" y="53" class="mono" font-size="13" letter-spacing="2.8" fill="${C.fog}">${esc(String(link.label).toUpperCase())}</text>
  <text x="300" y="55" class="sans" font-size="21" fill="${C.bone}">${esc(link.value)}</text>
  <text x="1160" y="56" class="sans" font-size="24" fill="${C.silver}" text-anchor="end">↗</text>`;
  return panel({ w: m ? 600 : 1200, h: m ? 124 : 92, label: `${link.label}: ${link.value}`, body, bg: C.carbon, grid: false });
}

export default {
  numbered: true,
  required: ['title', 'links'],
  render(sec, ctx) {
    const parts = [ctx.art(sec.id, (m) => drawHead(sec, ctx.num, m), `${sec.title}${sec.titleTail ?? ''}. ${sec.intro ?? ''} ${(sec.pills ?? []).map((p) => p.text ?? p).join('. ')}`)];
    sec.links.filter((l) => l.show !== false).forEach((l, i) => {
      const key = l.key ?? String(l.label).toLowerCase().replace(/[^a-z0-9]+/g, '-');
      parts.push(ctx.art(`${sec.id}-${key}`, (m) => drawRow(l, i, m), `${l.label}: ${l.value}`, l.href));
    });
    return parts.join('\n\n');
  },
};
