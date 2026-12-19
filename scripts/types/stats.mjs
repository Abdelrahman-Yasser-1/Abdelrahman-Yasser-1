// A heading with a caption, followed by live stat cards from external services.
// { caption, cards: [{ src, alt, width }] }
import { C, esc, panel, heading } from '../lib/svg.mjs';

function draw(sec, num, m) {
  const w = m ? 600 : 1200, h = m ? 170 : 234;
  const cap = sec.caption ? `  <text x="${m ? 36 : 56}" y="${m ? 142 : 186}" class="mono" font-size="${m ? 17 : 14}" letter-spacing="0.6" fill="${C.fog}">${esc(sec.caption)}</text>` : '';
  return panel({ w, h, label: `${sec.title}${sec.titleTail ?? ''}`, body: heading(m, num, sec) + '\n' + cap });
}

export default {
  numbered: true,
  required: ['title', 'cards'],
  render(sec, ctx) {
    const head = ctx.art(sec.id, (m) => draw(sec, ctx.num, m), `${sec.title}${sec.titleTail ?? ''}`);
    const cards = sec.cards.filter((c) => c.show !== false).map((c) => `<img width="${c.width ?? 410}" src="${esc(c.src)}" alt="${esc(c.alt ?? '')}"/>`).join('\n');
    return `${head}\n\n${cards}`;
  },
};
