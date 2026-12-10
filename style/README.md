# COBALT style kit

The COBALT app's look (hex honeycomb, live hex effects, four themes, hover polish, calm motion) as a drop-in kit for any of Zac's tools.

- **Use it:** add `cobalt-style.css` + `cobalt-style.js` (link them or paste them inline), set `<html data-theme="dark">`, wrap content in `<main class="wrap">`.
- **Rules:** [COBALT-UI-GUIDE.md](COBALT-UI-GUIDE.md), written so any AI can follow it.
- **See it:** `index.html` (every component), `templates/explainer.html` (one-page explainer).
- **Make pages:** `builder.html`, a one-page explainer builder (works offline, exports one self-contained HTML file).

Live after merge: https://zbruntmy.github.io/Cobalt/style/ · builder at https://zbruntmy.github.io/Cobalt/style/builder.html

Maintainers: edit `cobalt-style.css`, `cobalt-style.js` or `src/*.html`, then run `python3 tools/build_style.py` (from the repo root) to regenerate `index.html`, `templates/explainer.html` and `builder.html`. Commit sources and outputs together.
