# Editing the profile

Everything on the profile comes from **`profile.json`**. `README.md` and the
images in `assets/` are generated from it. Don't edit them by hand: the next
run overwrites them.

```sh
# edit profile.json, then:
node scripts/generate.mjs     # optional, to check locally
git commit -am "…" && git push
```

On push to `main`, the **Generate profile** workflow runs the script and
commits anything that changed.

## How the file works

- `sections` is the whole page, top to bottom. Move an entry to move the section.
- `"show": false` hides a section, project, experience item, link, badge or stat card.
- Sections with a heading are numbered (01), (02)… automatically, counting only visible ones.
- Each section's `id` must be unique. It is also its anchor (`#projects`) and its image name (`assets/<id>.svg`).
- `theme.accent` is the blue used for prompts, ✓ marks, status pills and list bars.
- Your editor autocompletes fields and flags mistakes through `profile.schema.json`.

## Section types

| type | What it draws | Main fields |
|---|---|---|
| `header` | Hero banner with the name in chrome | `name`, `tagline`, `greeting`, `status`, `chips`, `href` |
| `typing` | Animated typing line | `lines` |
| `badges` | Row of link badges or counters | `items`: `{ label, logo, href, primary }` or `{ image, href, alt }` |
| `keyvalue` | Terminal-style facts plus arrow lists | `rows`: `{ key, value }`, `lists`: `{ title, items }`, `file` |
| `projects` | Clickable project cards | `items`: `{ repo, title, status, blurb, chips, preview }`, `allReposLink` |
| `list` | Stacked cards with an accent bar | `items`: `{ title, body }` |
| `grid` | Numbered cards in columns | `items`: `{ title, sub }`, `columns` |
| `chips` | Labelled groups of tags | `groups`: `{ label, items }` |
| `stats` | Heading plus live stat cards | `caption`, `cards`: `{ src, alt, width }` |
| `contact` | Intro, status pills and one row per link | `intro`, `pills`: `{ text, live }`, `links`: `{ label, value, href }` |
| `footer` | Closing banner | `title`, `tagline`, `mobileTagline` |
| `image` | A picture you made yourself | `src`, `mobileSrc`, `alt`, `href` |
| `raw` | Markdown or HTML pasted in as is | `content` |

Numbered types (with `label`, `title` and `titleTail`): `keyvalue`, `projects`, `list`, `grid`, `chips`, `stats`, `contact`.

### Example: add a section

```json
{
  "id": "certifications", "type": "list",
  "label": "CERTIFICATIONS", "title": "Always", "titleTail": " learning",
  "items": [
    { "title": "Meta React Native Specialization", "body": "Coursera, 2024" }
  ]
}
```

Put it where you want it in `sections`. The sections after it renumber themselves.

### Project previews

`preview` holds up to 4 terminal lines. `"left|right"` puts `right` in a right-aligned
column. A first line starting with `❯` is shown as a prompt.

## Adding a new kind of section

Add `scripts/types/<name>.mjs`:

```js
import { panel, heading } from '../lib/svg.mjs';

export default {
  numbered: true,              // gets a (NN) number
  required: ['title'],         // checked before anything is drawn
  render(section, ctx) {
    // ctx.art(name, draw, alt, href?) writes assets/<name>.svg and the
    // mobile copy, and returns the <picture> markup for the README.
    // draw(mobile) returns SVG text: 1200px wide on desktop, 600px on phones.
    return ctx.art(section.id, (m) => panel({
      w: m ? 600 : 1200, h: m ? 136 : 186, label: section.title,
      body: heading(m, ctx.num, section),
    }), section.title);
  },
};
```

The generator picks it up automatically. Add its fields to `profile.schema.json` for autocomplete.

## Commit identity

Commit to this repo only as `Abdelrahman Yasser <abdelrahman.yasser.365@gmail.com>`.
Run `git config user.email` in your clone to check. Avoid the web editor and the
Merge button, because both add `noreply@github.com` as the committer.
