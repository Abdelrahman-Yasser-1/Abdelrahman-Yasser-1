// Stacked cards with a title, text and an accent bar. Good for experience,
// certifications, talks, education. { items: [{ title, body, show }] }
import { C, esc, wrap, panel, heading, delay } from '../lib/svg.mjs';

function draw(sec, items, num, m, accent) {
  const W = m ? 600 : 1200, pad = m ? 42 : 62, cardW = W - pad * 2;
  const perLine = m ? 52 : 120, tf = m ? 26 : 24, bf = m ? 19 : 17, lh = m ? 28 : 26;
  let y = m ? 148 : 194, body = heading(m, num, sec) + '\n';
  items.forEach((it, i) => {
    const lines = it.body ? wrap(it.body, perLine) : [];
    const h = 40 + tf + (lines.length ? 18 + lines.length * lh : 0) + 14;
    body += `  <g class="rise" ${delay(0.07 * i)}>
    <rect x="${pad}" y="${y}" width="${cardW}" height="${h}" rx="14" fill="${C.carbon}" fill-opacity="0.75" stroke="#ffffff" stroke-opacity="0.07"/>
    <rect x="${pad}" y="${y + 22}" width="3" height="${tf + 6}" rx="1.5" fill="${accent}"/>
    <text x="${pad + 24}" y="${y + 24 + tf}" class="display" font-size="${tf}" letter-spacing="-0.6" fill="${C.bone}">${esc(it.title)}</text>
${lines.map((l, j) => `    <text x="${pad + 24}" y="${y + 34 + tf + (j + 1) * lh}" class="sans" font-size="${bf}" fill="${C.fog}">${esc(l)}</text>`).join('\n')}
  </g>\n`;
    y += h + 12;
  });
  return panel({ w: W, h: y + (m ? 30 : 44), label: `${sec.title}${sec.titleTail ?? ''}`, body });
}

export default {
  numbered: true,
  required: ['title', 'items'],
  render(sec, ctx) {
    const items = sec.items.filter((i) => i.show !== false);
    const alt = `${sec.title}${sec.titleTail ?? ''}: ` + items.map((e) => `${e.title}. ${e.body ?? ''}`).join(' ');
    return ctx.art(sec.id, (m) => draw(sec, items, ctx.num, m, ctx.accent), alt);
  },
};
