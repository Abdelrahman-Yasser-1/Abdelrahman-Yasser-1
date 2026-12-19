// A row of links shown as shields.io badges, or any image badges (counters etc.).
// Item: { label, href, logo, primary } for a shield, or { image, href, alt } for a ready-made image.
import { esc } from '../lib/svg.mjs';

const shield = (s) => encodeURIComponent(String(s).replace(/-/g, '--').replace(/_/g, '__'));

export default {
  numbered: false,
  required: ['items'],
  render(sec) {
    return sec.items.filter((i) => i.show !== false).map((i) => {
      const src = i.image ?? `https://img.shields.io/badge/${shield(i.label)}-${i.primary ? 'e9e9ec' : '121214'}?style=for-the-badge${i.logo ? `&logo=${encodeURIComponent(i.logo)}&logoColor=${i.primary ? '070708' : 'e9e9ec'}` : ''}`;
      const img = `<img src="${esc(src)}" alt="${esc(i.alt ?? i.label)}"/>`;
      return i.href ? `<a href="${esc(i.href)}">${img}</a>` : img;
    }).join('\n');
  },
};
