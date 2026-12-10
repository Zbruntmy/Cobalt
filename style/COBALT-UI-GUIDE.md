# COBALT UI Guide (v1)

How to make any of Zac's tools look and feel like the COBALT study app. Written for an AI (Claude, Gemini, anything) or a person. Follow it literally: when this guide gives a value, use that value.

**The look in one line:** next-gen and high-tech, but not busy. Dark navy surfaces, one bright accent colour, a faint honeycomb at the top of the page that quietly comes alive, condensed display headings, small mono labels, and calm motion.

---

## 1. Start here: add the kit

The kit is two files in the Cobalt repo, `style/cobalt-style.css` and `style/cobalt-style.js`. Pick one way:

**A. Link it (simplest, needs internet):**
```html
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
  <link rel="stylesheet" href="https://zbruntmy.github.io/Cobalt/style/cobalt-style.css">
  <script src="https://zbruntmy.github.io/Cobalt/style/cobalt-style.js"></script>
</head>
<body>
  <main class="wrap"> ...your page... </main>
</body>
</html>
```

**B. Inline it (single-file tools, offline apps, Claude artifacts):** paste the whole CSS file into one `<style>` in `<head>` and the whole JS file into one `<script>` in `<head>`. Change nothing inside them. `style/templates/explainer.html` is a ready example of this.

Rules for both:
- Put the script in `<head>` (it sets the saved theme before the page paints).
- Put the page background on `<body>` only. Never give `<html>` a background, or it covers the honeycomb.
- Wrap page content in `<main class="wrap">` (760px column) or `<main class="wrap wide">` (1080px).
- Without the JS you still get the static honeycomb and every component. The JS adds the live hex effects, the theme button and scroll reveals.

---

## 2. Themes and colour tokens

Set the theme on `<html data-theme="...">`. Four themes, `dark` is the default and is called **Cobalt** in the UI.

| Token | Cobalt `dark` | Forest `forest` | Ruby `ruby` | Light `light` | Use for |
|---|---|---|---|---|---|
| `--bg` | #0B1220 | #0A0F0C | #120B0E | #f1f5f9 | Page background |
| `--surface` | #111827 | #121A15 | #1A1215 | #ffffff | Cards, tiles, inputs |
| `--surface2` | #1E293B | #1C2B21 | #2B1C21 | #e2e8f0 | Bar tracks, table heads, code |
| `--ink` | #E2E8F0 | #E2E8F0 | #E2E8F0 | #0d1526 | Main text |
| `--muted` | #94A3B8 | #94A3B8 | #94A3B8 | #475569 | Secondary text, labels |
| `--line` | #334155 | #2E4234 | #422E35 | #cbd5e1 | Borders, dividers |
| `--accent` | #1E6FD9 | #43A047 | #C22E42 | #0047ab | Brand colour, primary, focus, links |
| `--safe` | #5fd39a | #5fd39a | #5fd39a | #1a7a4f | Correct, done, good |
| `--miss` | #ff7b6e | #ff7b6e | #FF9E7A | #c0352b | Wrong, danger, hard mode |
| `--warn` | #f2b544 | #f2b544 | #f2b544 | #9a5c00 | Due, caution, traps |

Each of `--accent`, `--safe`, `--miss`, `--warn` has a `-soft` partner (a 9 to 16% tint) for backgrounds. Glow tokens: `--glow-ring`, `--glow-soft`, `--glow-mark`.

Colour rules:
- **Always use the tokens** (`var(--accent)`), never raw hex in components. That is what makes all four themes work for free.
- One accent per screen. Status colours (safe, miss, warn) are for meaning only, never decoration.
- Ruby's miss is pale coral on purpose, so "wrong" never looks like the ruby accent. Don't change it.
- **Light must keep `color-scheme: only light`** (the kit sets it). Without it, Chrome and Edge "auto dark mode" repaints Light grey on Zac's PC.
- Text on an accent fill uses `--accent-ink` (white).

Theme switching: any element with a `data-cs-theme` attribute becomes the theme button (it cycles Cobalt, Forest, Ruby, Light and relabels itself). In code: `CobaltStyle.setTheme("forest")`, `CobaltStyle.cycleTheme()`, `CobaltStyle.getTheme()`. The choice is saved per site. Standard placement: `<button class="iconbtn" data-cs-theme>⬢ Cobalt</button>` as the first thing in the page header (top right on PC, top left on phones).

---

## 3. Fonts and type

| Role | Font | Where |
|---|---|---|
| Display | Barlow Semi Condensed 600/700 (`--f-display`) | h1 to h4, tile titles, big numbers, verdicts |
| Body | Inter 400/500/600 (`--f-body`) | All reading text, buttons |
| Mono | JetBrains Mono 500 (`--f-mono`) | Eyebrows, labels, chips, meta lines, timers, code |

Scale: body 15px / 1.6. h1 `clamp(2.4rem,7vw,3.3rem)` with .04em tracking. h2 1.5rem. h3 1.12rem. Big stat numbers 1.5rem display bold. Labels .66 to .76rem mono.

- **Eyebrow** (`.eyebrow`): tiny uppercase mono in a brightened accent, letter-spacing .14em. It names every section. Example: `THE SPLIT`, `YOUR NUMBERS`, `MODES`.
- **Label** (`.lbl`): same idea in muted colour, for field names and captions.
- **Lede** (`.lede`): the one or two sentence intro under the h1, muted, max 60 characters wide.
- **Meta** (`.meta`): a row of small mono facts, for example `129 cards · 11 PBQs` and `Progress saves on this device`.

---

## 4. Words and labels

- Short, plain, direct. Sentence case for buttons and headings. UPPERCASE only comes from `.eyebrow`, `.lbl` and stat labels (CSS does it; type them in normal case).
- Buttons say what happens: "Start drill", "Export progress", "Study guide · D2". Not "Submit" or "OK".
- Use `·` (middle dot) to join short facts: `D2 · Threats`, `30 questions · best streak 12`.
- Numbers are facts, not decoration: "23 due now", "86% last exam".
- Emojis: no. Use the line icons (section 6). The only glyphs in the kit are `⬢` (hex) and `☀` on the theme button.

---

## 5. Layout

- Single column, centred: `.wrap` (760px) or `.wrap.wide` (1080px). Sections are `<section>` elements; the wrap puts 36px between them and each section stacks its children 14px apart.
- Every section starts with an `.eyebrow`.
- Page header: `<header class="top">` holds theme button, eyebrow, optional `.brand` (logo + h1), `.lbl` tagline, `.lede`, `.meta`, then optional big chips. It ends with a 2px accent rule.
- Grids: `.row` (wrapping flex row of buttons), `.row2`, `.row3`, `.row4` (equal columns), `.stack` (vertical list), `.tiles` (2 columns, `.tiles.three` for 3). All collapse on phones (under 560px).
- Radii: 8px inputs, 10px buttons/stat tiles, 12px tiles/callouts, 14px cards, 999px chips and pills.
- Mobile first: tap targets at least 44px tall (buttons are 48px), nothing relies on hover.

---

## 6. Components (copy this markup)

**Buttons**
```html
<button class="btn primary">Start drill</button>   <!-- one per view: the main action, glows -->
<button class="btn">Secondary</button>
<button class="btn ghost">Ghost</button>
<button class="btn safe">Mark known</button> <button class="btn warn">Skip</button> <button class="btn miss">Reset</button>
<button class="btn sm">Small</button>  <button class="linkbtn">Text link button</button>
```
Links styled as buttons: `<a class="btn" href="...">`.

**Chips, toggles, pills**
```html
<div class="chips"><button class="chip on">All</button><button class="chip">D1</button></div>
<div class="chips big"><button class="chip on">Security+</button><button class="chip">AWS</button></div> <!-- main switcher -->
<button class="toggle on">Review mode</button>
<span class="pill">D1</span> <span class="pill safe">Known</span> <span class="pill warn">Due</span> <span class="pill miss">Weak</span>
```

**Callout: "do this next"** (`.next`, optional tone `safe` / `warn` / `miss`)
```html
<div class="next"><b>Study next: D2 · Threats</b><p>Why it matters, one line.</p>
  <div class="row"><button class="btn primary">Go</button><button class="btn">Later</button></div></div>
```

**Stats** (big number, mono caption, thin bar; bar tone optional)
```html
<div class="stats">
  <div><b>182</b><span>Seen / 410</span><i class="sbar"><i style="width:44%"></i></i></div>
  <div><b>23</b><span>Due now</span><i class="sbar warn"><i style="width:13%"></i></i></div>
</div>
```

**Tiles** (choices or modes; use `<button>` or `<a>` so they can be focused)
```html
<div class="tiles">
  <button class="tile main"><b>Smart Mix</b><span>The recommended choice.</span></button>
  <button class="tile"><b>Quick Flip</b><span>Short description.</span></button>
  <button class="tile hard full"><b>The Crucible</b><span>The hard or risky option, full width.</span></button>
</div>
```

**Card** (main content box; corner hex added automatically; `.hover` makes it react like a tile, `.plain` removes the hex)
```html
<div class="card"><h3>Title</h3><p>Body text.</p></div>
```

**Feedback and clues**
```html
<div class="fb good"><div class="verdict">Correct</div><p>Why.</p></div>   <!-- .bad, .idk -->
<div class="clue"><b>Key clue</b>One memorable line.</div>                <!-- .safe .warn .miss -->
```

**Steps, hex bullets, table, progress**
```html
<ol class="steps"><li><div><b>Step title</b><p>One idea per step.</p></div></li></ol>
<ul class="ticks"><li>Plain</li><li class="safe">Good</li><li class="warn">Caution</li><li class="miss">Bad</li></ul>
<div class="table-wrap"><table class="cs"><thead><tr><th>Col</th></tr></thead><tbody><tr><td>Cell</td></tr></tbody></table></div>
<div class="bar"><i style="width:62%"></i></div>
```

**Forms and modal**
```html
<div class="field"><span class="lbl">Name</span><input type="text"></div>
<div class="modal"><div class="box"><h2>Title</h2><p class="note">Text</p><div class="row"><button class="btn primary">OK</button></div></div></div>
```

**Line icons:** inline SVG, 24×24 viewBox, `class="ic"`, strokes only (the kit sets stroke 1.8, round caps, `currentColor`). Put the icon first inside the label: `<b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="..."/></svg>Study guide</b>`. Simple geometric outlines only; no filled or multi-colour icons.

**Watermark:** see section 7.

**Logo mark (optional):** an inline SVG with `class="mark"` inside `.brand` next to the h1 gets the accent colour, a soft glow and a one-time glow-in on load.

---

## 7. Background and effects

All automatic once the kit is in:
- **Honeycomb strip:** flat-top hexes (side 18px), 15% accent, only the top 560px of the page, fading out by the bottom. Content area below stays clean.
- **Header glow:** a soft radial accent glow behind the header.
- **Live hexes (JS):** hexes near the top glow brighter, one or two hexes slowly pulse every few seconds, a scan line drifts down the screen about every 13 seconds, and a faint glow follows the mouse on PCs.
- Turn the live effects off on a busy tool with `<html data-cs-fx="off">`.

**Watermark (opt-in, recommended for a tool with its own logo):** a big faint copy of the tool's logo fixed at the bottom right, behind the content, tinted with the theme accent (5% opacity, 7% in Light, 460px; 300px on phones; hidden when printing). Turn it on with `<html data-cs-watermark>`. With nothing else it shows a double hex mark. To use the tool's own logo, put the logo's SVG anywhere in the page with `data-cs-logo` (it stays hidden; only its shape is used, so any fill colour works):
```html
<html lang="en" data-theme="dark" data-cs-watermark>
...
<svg data-cs-logo viewBox="0 0 100 100"><path d="..."/></svg>
```
Or in script: `CobaltStyle.setWatermark(svgMarkupString)`; `CobaltStyle.setWatermark(false)` turns it off. CSS-only pages can set `:root{--watermark:url("data:image/svg+xml,...")}`. Tune with `--watermark-size` and `--watermark-opacity`, but keep it faint: if you notice it before the content, it is too strong. One watermark per page, never a second logo or image in the background.

Do not add other background patterns, gradients, particles or images. The honeycomb is the texture.

---

## 8. Motion rules

- Calm and quick: 0.18s for hover, 0.24 to 0.3s for things entering, nothing over 0.5s except the ambient hexes.
- Hover (only on devices that really hover): tiles lift 3px, glow and spin their corner hex 60°; buttons lift 1px and pick up an accent border; primary buttons glow brighter. Keyboard focus gets the same look plus a 2px accent outline. Press: slight push down.
- Entrances: `.vin` (fade up 8px), `.slidein` (slide from right), `.reveal` (fade up when scrolled into view, JS). Answer feedback: `.flash-ok` (green ring pulse), `.flash-no` (short shake).
- **Reduced motion is a rule, not an option:** everything above sits inside `prefers-reduced-motion: no-preference`; with reduced motion only colour and border changes remain, and the live hexes stop. Any new animation you add must follow the same pattern.
- Never: bouncing, spinning loaders that don't stop, parallax, auto-playing carousels, confetti.

---

## 9. Do and don't

| Do | Don't |
|---|---|
| Use tokens for every colour | Hard-code hex values in components |
| One `.btn.primary` per view | Make every button primary |
| Start each section with an `.eyebrow` | Use big coloured section banners |
| Keep text short and plain | Use emojis or exclamation marks for energy |
| Use status colours for meaning | Paint things green or red for looks |
| Test all four themes and a 390px phone width | Ship a page that only works in dark |
| Keep `color-scheme: only light` in Light | Let browser auto dark mode repaint Light |
| Wrap new motion in `prefers-reduced-motion: no-preference` | Add motion that ignores reduced motion |
| Use `<button>`/`<a>` for anything clickable | Make clickable `<div>`s |
| Keep content under the honeycomb readable on `--bg` | Put text directly on top of extra imagery |

---

## 10. Checklist before you hand a page back

1. `<html data-theme="dark">`, kit CSS + JS in `<head>`, content in `<main class="wrap">`.
2. Header has the theme button, eyebrow, h1, lede. A tool with its own logo turns on the watermark with that logo.
3. Every section starts with an eyebrow; one primary action per view.
4. No raw colours; all four themes look right; Light is not grey.
5. Works at 390×844 (phone) with nothing cut off; tap targets 44px+.
6. Keyboard: Tab reaches every control and shows the accent outline.
7. Reduced motion: no movement except colour changes.
8. No console errors.

---

## 11. Prompt to give another AI

> Style this page with the COBALT UI kit. Follow the COBALT UI Guide exactly: include `cobalt-style.css` and `cobalt-style.js` (inline them if the page must be one file), set `<html data-theme="dark">`, wrap content in `<main class="wrap">`, use only the kit's classes and colour tokens, put a `data-cs-theme` button in the header, turn on the watermark (`data-cs-watermark`) with the tool's own logo as an `<svg data-cs-logo>` if it has one, start every section with an `.eyebrow`, one `.btn.primary` per view, respect reduced motion, and check all four themes plus a 390px phone width. Don't invent new colours, fonts, backgrounds or animations.

---

## 12. The page builder

`style/builder.html` is a working one-page explainer builder (single file, works offline). Pick blocks on the left, see the page live on the right, switch themes, check phone width, then **Download HTML** (one self-contained file with the kit inside), **Copy HTML**, or **Print / PDF**. Work autosaves in the browser.

**Have another AI write the content:** ask it for JSON in this format, then paste it into the builder's **JSON** box and press Load.

```json
{
  "title": "Page title",
  "eyebrow": "Topic · Subtopic",
  "lede": "One or two sentences on what this page explains.",
  "meta": "One-page explainer | 5 min read",
  "footer": "Footer line",
  "theme": "dark",
  "watermark": "on",
  "logo": "<svg viewBox=\"0 0 100 100\"><path d=\"...\"/></svg>  (optional; blank = hex mark)",
  "blocks": [
    {"type": "section", "eyebrow": "Label", "title": "Optional heading", "text": "One paragraph per line"},
    {"type": "text", "text": "Paragraphs, blank line between them"},
    {"type": "tiles", "eyebrow": "Label", "cols": "2", "items": "Title | text | main\nTitle | text\nTitle | text | hard"},
    {"type": "cards", "eyebrow": "Label", "cols": "1", "items": "Title | text"},
    {"type": "steps", "eyebrow": "Label", "items": "Step title | detail\nStep title | detail"},
    {"type": "list", "eyebrow": "Label", "items": "Plain item\n+ good item\n! bad item\n? caution item"},
    {"type": "callout", "title": "Common trap", "text": "Text", "tone": "warn"},
    {"type": "clue", "label": "Key clue", "text": "One line", "tone": "accent"},
    {"type": "stats", "eyebrow": "Label", "items": "42 | Cards | 60 | safe\n7 | Weak | 10 | miss"},
    {"type": "table", "eyebrow": "Label", "rows": "Header A | Header B\nCell | Cell"},
    {"type": "code", "eyebrow": "Label", "code": "aws s3 ls"},
    {"type": "buttons", "items": "Open the app | https://example.com | primary\nSecond link | https://example.com"},
    {"type": "divider"}
  ]
}
```
Field notes: `watermark` is `on` or `off`; `logo` is optional SVG markup (used only as a shape, never as page content); items are one per line with ` | ` between fields; `theme` is `dark`, `forest`, `ruby` or `light`; `tone` is `accent`, `safe`, `warn` or `miss`; `cols` is a string. Inline formatting anywhere: `**bold**`, `*italic*`, `` `code` ``, `[text](https://url)`.

**Extending the builder:** new block types go in the `TYPES` table (editor fields) and `renderBlock()` (HTML, kit classes only) in `style/src/builder.html`, then run `python3 tools/build_style.py`.

---

## 13. Where things live (Cobalt repo)

| File | What |
|---|---|
| `style/cobalt-style.css` | The kit's CSS (tokens, background, components, motion) |
| `style/cobalt-style.js` | Live hex effects, theme switcher, scroll reveals |
| `style/index.html` | Showcase of every component |
| `style/templates/explainer.html` | One-page explainer template, kit inlined |
| `style/builder.html` | The page builder |
| `style/src/` | Sources for the three pages above; build with `python3 tools/build_style.py` |

The COBALT app itself (`src/cobalt.html`) keeps its own built-in copy of this look; the kit was extracted from it on Dec 10 2026. If the app's look changes, update the kit to match.
