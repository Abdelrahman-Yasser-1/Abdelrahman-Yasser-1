// Animated typing banner (readme-typing-svg), smaller on phones.
import { esc } from '../lib/svg.mjs';

const url = (sec, size, width) => 'https://readme-typing-svg.demolab.com?' + new URLSearchParams({
  font: sec.font ?? 'Geist Mono', weight: '500', duration: '3000', pause: '800', color: (sec.color ?? '#E9E9EC').replace('#', ''),
  center: 'true', vCenter: 'true', lines: sec.lines.join(';'), size: String(size), width: String(width),
}).toString().replace(/\+/g, '+');

export default {
  numbered: false,
  required: ['lines'],
  render(sec) {
    return `<picture>
  <source media="(max-width: 700px)" srcset="${esc(url(sec, 15, 420))}"/>
  <img src="${esc(url(sec, 20, 820))}" alt="${esc(sec.lines.join(' · '))}"/>
</picture>`;
  },
};
