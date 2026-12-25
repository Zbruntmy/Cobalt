# COBALT: notes for Claude

COBALT is Zac's cert-study app. Decks: Security+ SY0-701 (passed), AWS Cloud Practitioner CLF-C02 (passed) and ITIL 4 Foundation (current focus).
It ships two ways from ONE source file:

| What | Where |
|---|---|
| **Source of truth** | `src/cobalt.html`: single self-contained page (all data + engine) |
| Installable phone/PC app (PWA) | repo root: `index.html` + `sw.js` (BUILT, don't hand-edit), served by GitHub Pages at https://zbruntmy.github.io/Cobalt/ |
| Claude artifact copy | slug `14a6d7a1-6e1e-421e-baa2-ef933f8b6e3b`, publish `src/cobalt.html` as `index.html` |

## Workflow for ANY change
1. Edit `src/cobalt.html` only.
2. `python3 tools/build.py` → regenerates root `index.html` + `sw.js` (the cache name is a content hash, so installed apps update automatically).
3. Test (see below). Then commit `src/cobalt.html`, `index.html` and `sw.js` together and push to `main`.
4. If the artifact tools are available, republish `src/cobalt.html` to the artifact slug above so both copies match.

**Never update only the artifact.** Wave 5 (the Crucible) once landed in the artifact but not here, so the phone app missed it.

## Style kit (`style/`)
The app's look is also packaged as a reusable kit for Zac's other tools: `style/cobalt-style.css` + `style/cobalt-style.js`, rules in `style/COBALT-UI-GUIDE.md`, plus a showcase, an explainer template and a page builder. Edit the kit or `style/src/*.html`, then `python3 tools/build_style.py`. The app does NOT load the kit (it keeps its own copy in `src/cobalt.html`), so a look change in the app should be mirrored in the kit. The service worker only caches the app page itself, so pages under `style/` are never served from its cache.

## Data formats (in `src/cobalt.html`)
- Decks: Security+ data is the global `DECK` / `PBQ` / `HARD`. AWS data lives in its own `<script>` block as `AWS.DECK` / `AWS.PBQ` / `AWS.HARD` (ids start `aws_`, `awp-`, `awh_`/`awx_`). ITIL 4 Foundation data is `ITIL.DECK` / `ITIL.PBQ` / `ITIL.HARD` / `ITIL.MOCK` (ids `itl_`, `itp-`, `itx_`, `itm_`); its domains 1–7 are the syllabus's 7 learning outcomes, weighted by their share of the 40 exam questions. `DECKSETS` lists the decks; `META` inside the engine holds each deck's name, exam, domains `DOM`, weights `WT` and objectives `OBJ`. To add a deck: add a data block, add it to `DECKSETS`, and add its `META` entry. Card ids must be unique across ALL decks.
- `DECK.push({...})` cards: `id` (unique), `d` domain number (1–5 for Security+, 1–4 AWS, 1–7 ITIL), `o` objective "1.4", `g` confusion-pair group, `t` term, `f` definition, `q` MC question, `a[4]` options (`a[0]` is ALWAYS correct; shuffled at render), `w[4]` why each option is wrong (`w[0]` is `""`), `c` key clue.
- `AWS.MOCK` (ids `awm_`) and `ITIL.MOCK` (ids `itm_`): mock-exam banks, used only by the Full Mock Exam and the Weak Drill. Same shape, plus optional `n:2` for multiple-response items: `a` has 5 options, `a[0..n-1]` are all correct, `w[0]` is `""` and `w[1..n-1]` say why the other correct picks are right. A deck gets the mock exam by having `mock:{n,min,cut,label,d}` in its `META` entry (`d` is the home tile text). `raw:1` scores it on questions right, with `cut` as the pass count (ITIL, 26 of 40), instead of the AWS scaled estimate. `bankFirst:1` fills a mock from unseen `MOCK` questions before other cards; `ITIL.MOCK` holds exactly one full 40-question paper in the exam's domain spread. An in-progress mock is kept under its own localStorage key `cobalt.mock`, not in `cobalt.v1`.
- `HARD` (Crucible): same shape. `lv:2` marks Inferno questions (60 s); everything in HARD is in the Crucible (75 s).
- `PBQ` entries: `type` is `"table"` (rows with `fx` fixed cells + dropdown answers `a[]`), `"order"` (`items[]` in correct order + `why[]`), or `"select"` (`lines[]` with `hit:true`; optional `hl` names what a hit is, default "Attack line").
- `OBJ` maps objective codes to names for the study guide.
- Card text is written in Claude's own words. Never paste text from copyrighted study material.
- Inside data strings, write `<\/script>`, never a raw closing script tag (it ends the page's script block).

## Testing
Validate data (unique ids, 4 options, `w[0]===""`, PBQ answers present in their option lists), then smoke-test modes headlessly (jsdom, or Chrome at 390×844). Check: home renders, an MC answer shows 4 breakdown rows, PBQ scoring, study guide, Crucible pause/resume, no console errors.

## Progress
User progress lives in each device's localStorage (`cobalt.v1`); Export/Import moves it. Don't change existing card `id`s, since progress is keyed to them.
