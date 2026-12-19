// "About"-style panel: a terminal bar, key/value rows, then arrow lists
// (side by side on desktop, stacked on phones).
// { rows: [{ key, value }], file?: "~/profile.yml", lists?: [{ title, items: [] }] }
import { C, esc, wrap, panel, heading, delay } from '../lib/svg.mjs';

function draw(sec, num, m) {
  const w = m ? 600 : 1200, x = m ? 36 : 56, right = w - x;
  let body = heading(m, num, sec) + '\n';
  const barY = m ? 148 : 181.6;
  body += `  <rect x="${x}" y="${barY}" width="${right - x}" height="40" rx="12" fill="${C.carbon}" fill-opacity="0.7"/>
  ${[C.live, C.silver, C.soft].map((c, i) => `<circle cx="${x + 22 + i * 18}" cy="${barY + 20}" r="5" fill="${c}"/>`).join('')}
  <text x="${right - 18}" y="${barY + 25}" class="mono" font-size="${m ? 15 : 12}" letter-spacing="2" fill="${C.mist}" text-anchor="end">${esc(sec.file ?? '~/profile.yml')}<tspan class="blink" fill="${C.silver}"> _</tspan></text>\n`;
  let y = m ? 236 : 271.6, lineY = 0;
  sec.rows.forEach((r, i) => {
    const kf = m ? 16 : 12, vf = m ? 25 : 19;
    const lines = wrap(r.value, m ? 34 : 80);
    let g = `<text x="${x + 4}" y="${y}" class="mono" font-size="${kf}" letter-spacing="2.4" fill="${C.mist}">${esc(String(r.key).toUpperCase())}</text>`;
    let last;
    if (m) {
      lines.forEach((l, j) => { last = y + 36 * (j + 1); g += `<text x="${x + 4}" y="${last}" class="sans" font-size="${vf}" fill="${r.highlight ? C.silver : C.bone}">${esc(l)}</text>`; });
    } else {
      lines.forEach((l, j) => { last = y + 26 * j; g += `<text x="${x + 240}" y="${last}" class="sans" font-size="${vf}" fill="${r.highlight ? C.silver : C.bone}">${esc(l)}</text>`; });
    }
    lineY = last + (m ? 22.5 : 20.5);
    g += `<line x1="${x}" y1="${lineY}" x2="${right}" y2="${lineY}" stroke="#ffffff" stroke-opacity="0.07"/>`;
    body += `  <g class="rise" ${delay(0.1 + i * 0.06)}>${g}</g>\n`;
    y = lineY + (m ? 45.5 : 49.5);
  });
  let end = lineY;
  const lists = sec.lists ?? [];
  if (lists.length) {
    const top = lineY + (m ? 63.5 : 71.5);
    const colW = (right - x) / (m ? 1 : lists.length);
    let my = top;
    let colsBottom = top;
    lists.forEach((list, li) => {
      const lx = m ? x + 4 : x + 4 + li * colW, af = m ? 22 : 18, step = m ? 40 : 38;
      let ly = m ? my : top;
      let g = `<text x="${lx}" y="${ly}" class="mono" font-size="${m ? 16 : 12}" letter-spacing="2.6" fill="${C.silver}">${esc(String(list.title).toUpperCase())}</text>`;
      ly += m ? 54 : 48;
      list.items.forEach((item, k) => {
        if (k) ly += step;
        g += `<text x="${lx}" y="${ly}" class="mono" font-size="${af}" fill="${C.silver}">→</text>`;
        wrap(item, m ? 46 : Math.floor(colW / 10.5)).forEach((l, j) => {
          if (j) ly += 30;
          g += `<text x="${lx + 32}" y="${ly}" class="sans" font-size="${af}" fill="${C.bone}">${esc(l)}</text>`;
        });
      });
      body += `  <g class="rise" style="animation-delay:${(0.5 + li * 0.1).toFixed(1)}s">${g}</g>\n`;
      colsBottom = Math.max(colsBottom, ly);
      my = ly + 62;
    });
    if (!m) for (let i = 1; i < lists.length; i++) body += `  <line x1="${x + i * colW + 0.5}" y1="${top - 16}" x2="${x + i * colW + 0.5}" y2="${colsBottom + 12}" stroke="#ffffff" stroke-opacity="0.08"/>\n`;
    end = colsBottom;
  }
  const h = Math.round(end + (m ? 36 : 56));
  return panel({ w, h, label: `${sec.title}${sec.titleTail ?? ''}`, body });
}

export default {
  numbered: true,
  required: ['title', 'rows'],
  render(sec, ctx) {
    const alt = `${sec.title}${sec.titleTail ?? ''}: ` + sec.rows.map((r) => `${r.key}: ${r.value}`).join('; ') + '. ' + (sec.lists ?? []).map((l) => `${l.title}: ${l.items.join('; ')}`).join('. ');
    return ctx.art(sec.id, (m) => draw(sec, ctx.num, m), alt);
  },
};
