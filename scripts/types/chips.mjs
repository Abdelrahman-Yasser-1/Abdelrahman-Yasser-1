// Labelled groups of chips that wrap onto new rows. { groups: [{ label, items: [] }] }
import { C, esc, panel, heading, delay, pillRows } from '../lib/svg.mjs';

function draw(sec, num, m) {
  const w = m ? 600 : 1200, x = m ? 36 : 56, right = w - x;
  let body = heading(m, num, sec) + '\n';
  let y = m ? 164 : 191, lineY = y;
  sec.groups.forEach((g, i) => {
    const n = String(i + 1).padStart(2, '0');
    let out = '';
    let chipTop;
    if (m) {
      out += `<text x="${x + 2}" y="${y}" class="mono" font-size="16" letter-spacing="2.4" fill="${C.silver}">(${n}) ${esc(String(g.label).toUpperCase())}</text>\n`;
      chipTop = y + 18;
    } else {
      out += `<text x="${x + 2}" y="${y + 23}" class="mono" font-size="12" letter-spacing="2.4" fill="${C.silver}">(${n})</text><text x="${x + 48}" y="${y + 23}" class="mono" font-size="12" letter-spacing="2.4" fill="${C.fog}">${esc(String(g.label).toUpperCase())}</text>\n`;
      chipTop = y;
    }
    const r = pillRows(g.items, m ? { x, y: chipTop, maxX: w - 24, f: 18, h: 43, padX: 17.5, rowGap: 12 } : { x: 292, y: chipTop, maxX: 1130, f: 14, h: 34, padX: 13, rowGap: 12 });
    out += r.svg;
    const last = i === sec.groups.length - 1;
    lineY = r.bottom + (m ? 17.5 : 12.1);
    if (!last) out += `    <line x1="${x}" y1="${lineY}" x2="${right}" y2="${lineY}" stroke="#ffffff" stroke-opacity="0.06"/>\n`;
    body += `  <g class="rise" ${delay(i * 0.08)}>\n${out}  </g>\n`;
    y = lineY + (m ? 34.5 : 10.5);
    if (last) lineY = r.bottom;
  });
  const h = Math.round(lineY + (m ? 36 : 56));
  return panel({ w, h, label: `${sec.title}${sec.titleTail ?? ''}`, body });
}

export default {
  numbered: true,
  required: ['title', 'groups'],
  render(sec, ctx) {
    const alt = `${sec.title}${sec.titleTail ?? ''}: ` + sec.groups.map((g) => `${g.label}: ${g.items.join(', ')}`).join('. ');
    return ctx.art(sec.id, (m) => draw(sec, ctx.num, m), alt);
  },
};
