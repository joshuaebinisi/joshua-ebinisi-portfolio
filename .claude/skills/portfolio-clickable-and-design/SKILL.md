---
name: portfolio-clickable-and-design
description: Add or change clickable, hoverable or pull-out things on Josh's hand-authored portfolio (pull cards, photo carousels, tap-to-open rows) and keep them in the site's design. Use when Josh asks to make an image, card, row or list clickable, to add a hover or pull-out effect, to add photos to Travel or History, or to restyle anything on the portfolio.
---

# Portfolio clickable things and design

The site is plain `index.html`, `styles.css` and `main.js` (no framework, no build step). Preview it with the `portfolio` entry in `.claude/launch.json` (python http.server on port 5500). Everything below is already in the files, so read the matching code before changing it.

## 1. Pull cards (the main clickable effect)

Hovering a card pushes it out with an orange shadow. A click pulls a collector card out of the page that spins 360 on drag, flips on tap, tilts under the pointer, and closes with Esc or the close button. Left and right arrow keys flip it. The code is the "Pull cards" block in `main.js` and the `.pullable` and `.pull__*` rules in `styles.css`.

### Things that become pull cards on their own

`.project`, `.prog-item`, `.rows .row` (shown as Leadership) and `.ledger tbody tr` (shown as Strategy, its text comes from `data-desc`). The pulled card is a copy of the element, so write the card's content to read well when it is bigger.

### Anything else, add `data-pull`

Put `data-pull="Label"` on a `<button>` (or any element). The label is the small kind tag on the card. For a picture card add:

| Attribute | What it does |
| --- | --- |
| `data-pull-group="name"` | Cards with the same group are numbered "No. 01 / 03" together |
| `data-photos="a|b"` | File names without `.jpg` |
| `data-alts="caption a|caption b"` | One caption per photo, shown under the picture |
| `data-base="assets/ugc/"` | Folder the files live in, `assets/travel/` when left out |
| `data-video`, `data-video-alt`, `data-video-first` | Clips (`name.mp4`, `name-poster.jpg`, `name-t.jpg`), and `data-video-first` lets a clip lead and play muted on hover |
| `data-url` | History stops only, adds a "Visit the website" link on the pulled card |
| `aria-label="Title, pull the card out"` | The text before `, pull` becomes the card title |

A picture card is only treated as a photo card if `kindOf` in `main.js` knows its class. The list today is `travel__card`, `hist__stop`, `lo-snap` and `ugc-shot__card`. For a new kind of picture card, add its class to that check and to the hover selector (`.pullable:hover` pushout, inside the hover media query near the end of `styles.css`). Use `.pull__body--shot` (`object-fit: contain`) when nothing in the picture may be cropped, which is how the analytics screenshots work.

Markup that works, copy it:

```html
<button class="lo-snap" type="button" data-pull="Comedy" data-pull-group="comedy"
  data-photos="comedy-stage" data-alts="On stage at the mic" aria-label="Comedy, pull the card out">
  <span class="lo-snap__photo"><img src="assets/travel/comedy-stage.jpg" alt="" width="900" height="1200" loading="lazy" decoding="async" /></span>
  <span class="lo-snap__cap">Comedy</span>
</button>
```

### Picture files

Strip metadata (including location) and resize with ffmpeg. A card with more than one picture also needs a 240px thumbnail per picture named `name-t.jpg`.

```
ffmpeg -i in.jpg -map_metadata -1 -vf "scale='min(900,iw)':-2" -q:v 4 name.jpg
ffmpeg -i name.jpg -vf "scale=240:-2" -q:v 5 name-t.jpg
```

Videos are scaled to 720 wide, libx264 crf 29, with a poster and a thumbnail.

## 2. Other clickable patterns already on the page

- **Carousels** (Travel and History) use one `carousel({ track, dots, prev, next, cards, onActive })` function. The arrows loop, so next on the last card goes to the first. Dots jump straight to a card.
- **Tap or hover to open rows** (the jazz styles, `.lo-genres`). A row opens on mouse hover (a `pointerenter` that only counts for `pointerType === 'mouse'`), on keyboard focus, and on a tap, one open at a time. Copy that pattern for any new list that reveals text under a label.
- **Tooltips** are `<span class="tooltip-trigger" data-tooltip="..." tabindex="0">`.
- **Scroll links** are `a[data-jump]`, which scroll to the form and focus it. The mountain layers and the legend are the camp links.

## 3. Design rules

- Dark theme first, light theme through the `data-theme="light"` variables in `:root`. One accent colour, `--color--orange` (currently `#FF8A6B`), used through the variable only, never as a hex in a rule. Text on an orange fill is `--color--on-accent` (dark). Small orange text uses `--color--orange-ink`, which light mode swaps for a deeper shade so it stays readable.
- Flat colours only, no gradients. Cards are `--color--charcoal` with a 1px line and 12 to 14px radius. Labels are mono, uppercase, wide letter spacing. Fonts are Archivo Narrow, Archivo and Roboto Mono.
- Hover pushout is `box-shadow: 6px 6px 0 var(--color--orange); translate: -2px -3px`. Keep a visible `:focus-visible` outline in orange. Respect `prefers-reduced-motion`.
- Mouse-only effects must not rely on `(hover: hover)` alone, because the in-app browser reports no hover. Use pointer events for the mouse case.
- Copy rules (also see the `my-writing-style` skill). No em or en dashes. No explanatory colons and no quotation marks around paraphrases. No earnings or program terms. Never show a faceless account handle as text. The Linktree button shows only the word Linktree.

## 4. Checking and shipping

1. Reload with a cache buster (`?r=N`) and fetch the three files with `cache: 'reload'`, because the preview serves cached copies.
2. Click `#loader` to skip the intro, set `data-theme` and `scrollBehavior = 'auto'` for tests, then click or hover the new thing and read the result. Smooth scroll and animations only advance while the pane paints, so take a screenshot before reading results.
3. Check both themes and a narrow width, and that `node --check main.js` passes.
4. Update the `README.md` note for anything new, then commit with an `update: ...` message ending in the Co-Authored-By line and push with `git push origin HEAD:main` (fast forward only). The live site deploys from main.
