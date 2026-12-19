// Project cards: a terminal preview, title, status pill, description and tech
// chips. Each card links to its repo. Optional "Browse all repositories" row.
// { items: [{ repo, title, status?, blurb, chips: [], preview: ["❯ cmd", "left|right"], url?, show }], allReposLink? }
import { C, esc, wrap, panel, heading, terminal, pillRows, monoW } from '../lib/svg.mjs';

function statusPill(xRight, y, text, f, accent) {
  if (!text) return '';
  const w = monoW(text, f, 0.6) + 26;
  return `    <rect x="${xRight - w}" y="${y}" width="${w}" height="${f + 14}" rx="${(f + 14) / 2}" fill="${accent}" fill-opacity="0.1" stroke="${accent}" stroke-opacity="0.55"/>
    <text x="${xRight - w + 13}" y="${y + f + 3}" class="mono" font-size="${f}" letter-spacing="0.6" fill="${accent}">${esc(text)}</text>\n`;
}

const chipStyle = { ls: 0.4, gap: 8, rowGap: 8, center: false, fill: 'none', fillOpacity: 1, strokeOpacity: 0.14, color: C.soft };

function card(p, m, accent, warn) {
  const maxLines = m ? 4 : 3, lines = wrap(p.blurb, m ? 54 : 84);
  if (lines.length > maxLines) warn(`"${p.title}" blurb is too long for its card and was cut; keep it under about ${m ? 210 : 250} characters.`);
  const shown = lines.slice(0, maxLines);
  const label = `${p.title}: ${p.blurb} Built with ${(p.chips ?? []).join(', ')}.${p.status ? ` ${p.status}.` : ''}`;
  if (!m) {
    const W = 1200, tx = 468, right = W - 40;
    const chips = pillRows(p.chips ?? [], { x: tx, y: 166, maxX: right, f: 12, h: 28, padX: 12, ...chipStyle });
    const H = Math.max(220, chips.bottom + 26);
    const body = terminal(24, 24, 408, H - 48, p.preview ?? [], 14, accent)
      + `    <text x="${tx}" y="68" class="display" font-size="30" letter-spacing="-1" fill="${C.bone}">${esc(p.title)}</text>\n`
      + statusPill(right - 40, 44, p.status, 12, accent)
      + `    <text x="${right}" y="68" class="sans" font-size="24" fill="${C.silver}" text-anchor="end">↗</text>\n`
      + shown.map((l, i) => `    <text x="${tx}" y="${104 + i * 25}" class="sans" font-size="17" fill="${C.fog}">${esc(l)}</text>`).join('\n') + '\n'
      + chips.svg;
    return panel({ w: W, h: H, label, body, bg: C.carbon, grid: false });
  }
  const W = 600, tx = 32, right = W - 32, termH = 170, ty = 24 + termH + 52, blurbY = ty + 40;
  const chips = pillRows(p.chips ?? [], { x: tx, y: blurbY + shown.length * 28 + 6, maxX: right, f: 14, h: 30, padX: 12, ...chipStyle });
  const body = terminal(24, 24, W - 48, termH, p.preview ?? [], 17, accent)
    + `    <text x="${tx}" y="${ty}" class="display" font-size="32" letter-spacing="-1" fill="${C.bone}">${esc(p.title)}</text>\n`
    + `    <text x="${right}" y="${ty}" class="sans" font-size="26" fill="${C.silver}" text-anchor="end">↗</text>\n`
    + statusPill(right - 40, ty - 28, p.status, 14, accent)
    + shown.map((l, i) => `    <text x="${tx}" y="${blurbY + i * 28}" class="sans" font-size="20" fill="${C.fog}">${esc(l)}</text>`).join('\n') + '\n'
    + chips.svg;
  return panel({ w: W, h: chips.bottom + 32, label, body, bg: C.carbon, grid: false });
}

function allRepos(m) {
  const W = m ? 600 : 1200, H = m ? 84 : 72;
  const body = `    <text x="${m ? 32 : 40}" y="${H / 2 + 7}" class="sans" font-size="${m ? 20 : 18}" fill="${C.fog}">Browse all repositories</text>
    <text x="${W - (m ? 32 : 40)}" y="${H / 2 + 8}" class="sans" font-size="${m ? 24 : 22}" fill="${C.silver}" text-anchor="end">↗</text>`;
  return panel({ w: W, h: H, label: 'Browse all repositories', body, bg: C.carbon, grid: false });
}

export default {
  numbered: true,
  required: ['title', 'items'],
  render(sec, ctx) {
    const items = sec.items.filter((p) => p.show !== false);
    for (const p of items) for (const k of ['repo', 'title', 'blurb']) if (!p[k]) throw new Error(`section "${sec.id}": a project is missing "${k}"`);
    const head = (m) => panel({ w: m ? 600 : 1200, h: m ? 136 : 186, label: `${sec.title}${sec.titleTail ?? ''}`, body: heading(m, ctx.num, sec) });
    const parts = [ctx.art(sec.id, head, `${sec.title}${sec.titleTail ?? ''}`)];
    for (const p of items) {
      parts.push(ctx.art(`${sec.id}-${p.repo.toLowerCase()}`, (m) => card(p, m, ctx.accent, ctx.warn), `${p.title}: ${p.blurb}`, p.url ?? `https://github.com/${ctx.user}/${p.repo}`));
    }
    if (sec.allReposLink !== false) parts.push(ctx.art(`${sec.id}-all`, allRepos, 'Browse all repositories', `https://github.com/${ctx.user}?tab=repositories`));
    return parts.join('\n\n');
  },
};
