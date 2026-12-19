// Closing banner: outlined title and a mono tagline. { title, tagline, mobileTagline? }
import { C, esc, wrap, panel } from '../lib/svg.mjs';

function draw(sec, m) {
  const w = m ? 600 : 1200;
  const lines = m ? wrap(sec.title, 12) : [sec.title];
  const f = m ? 60 : 68, top = m ? 100 : 108;
  let body = `  <rect width="${w}" height="3" fill="url(#signal)"/>\n`;
  lines.forEach((l, i) => { body += `  <text x="${w / 2}" y="${top + i * 60}" text-anchor="middle" class="display" font-size="${f}" letter-spacing="-2.5" fill="none" stroke="${C.bone}" stroke-opacity="0.45" stroke-width="1.2">${esc(l)}</text>\n`; });
  const ty = top + (lines.length - 1) * 60 + (m ? 46 : 50);
  const tag = String((m && sec.mobileTagline) || sec.tagline || '').toUpperCase();
  if (tag) body += `  <text x="${w / 2}" y="${ty}" class="mono" font-size="${m ? 15 : 13}" letter-spacing="${m ? 1.6 : 3}" fill="${C.fog}" text-anchor="middle">${esc(tag)}<tspan class="blink" fill="${C.silver}"> _</tspan></text>\n`;
  const h = Math.round(ty + (m ? 46 : 52));
  return panel({ w, h, label: sec.title, body, bg: C.void, grid: false });
}

export default {
  numbered: false,
  required: ['title'],
  render(sec, ctx) {
    return ctx.art(sec.id, (m) => draw(sec, m), sec.title, sec.href);
  },
};
