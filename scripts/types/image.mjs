// A hand-made picture you keep yourself: { src, mobileSrc?, alt, href? }.
// Files under ./assets used here are never touched by the generator.
import { esc } from '../lib/svg.mjs';

export default {
  numbered: false,
  required: ['src', 'alt'],
  render(sec) {
    const pic = `<picture>
${sec.mobileSrc ? `  <source media="(max-width: 700px)" srcset="${esc(sec.mobileSrc)}"/>\n` : ''}  <img src="${esc(sec.src)}" width="${sec.width ?? '100%'}" alt="${esc(sec.alt)}"/>
</picture>`;
    return sec.href ? `<a href="${esc(sec.href)}">\n${pic}\n</a>` : pic;
  },
};
