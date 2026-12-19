// Numbered cards in a grid: 3 columns on desktop, 1 on phones.
// { items: [{ title, sub }], columns?: 3 }
import { C, esc, panel, heading, delay } from '../lib/svg.mjs';

function draw(sec, num, m) {
  const w = m ? 600 : 1200, cols = m ? 1 : sec.columns ?? 3;
  const x0 = m ? 42 : 62, gap = m ? 12 : 11.5, cw = (w - x0 * 2 - gap * (cols - 1)) / cols, ch = m ? 106 : 124;
  let body = heading(m, num, sec) + '\n';
  const top = m ? 148 : 193.6;
  sec.items.forEach((it, i) => {
    const x = Math.round(x0 + (i % cols) * (cw + gap)), y = top + Math.floor(i / cols) * (ch + 12);
    body += `  <g class="rise" ${delay(i * 0.07)}>
    <rect x="${x}" y="${y}" width="${Math.round(cw)}" height="${ch}" rx="14" fill="${C.carbon}" fill-opacity="0.75" stroke="#ffffff" stroke-opacity="0.07"/>
    <text x="${x + 24}" y="${y + (m ? 34 : 36)}" class="mono" font-size="${m ? 16 : 12}" letter-spacing="2.4" fill="${C.silver}">(${String(i + 1).padStart(2, '0')})</text>
    <text x="${x + 22}" y="${y + (m ? 70 : 78)}" class="display" font-size="${m ? 32 : 28}" letter-spacing="-1" fill="${C.bone}">${esc(it.title)}</text>
    <text x="${x + 24}" y="${y + (m ? 98 : 106)}" class="mono" font-size="${m ? 17 : 13}" letter-spacing="0.8" fill="${C.fog}">${esc(it.sub ?? '')}</text>
  </g>\n`;
  });
  const rows = Math.ceil(sec.items.length / cols);
  const h = Math.round(top + rows * (ch + 12) - 12 + (m ? 32 : 52));
  return panel({ w, h, label: `${sec.title}${sec.titleTail ?? ''}`, body });
}

export default {
  numbered: true,
  required: ['title', 'items'],
  render(sec, ctx) {
    const alt = `${sec.title}${sec.titleTail ?? ''}: ` + sec.items.map((i) => `${i.title} (${i.sub})`).join('; ');
    return ctx.art(sec.id, (m) => draw(sec, ctx.num, m), alt);
  },
};
