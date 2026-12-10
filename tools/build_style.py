#!/usr/bin/env python3
"""Build the COBALT style kit pages. Usage (repo root): python3 tools/build_style.py
Inlines style/cobalt-style.css + style/cobalt-style.js into the pages in style/src/ so each
output is ONE self-contained HTML file that works offline:
  style/src/showcase.html  -> style/index.html
  style/src/explainer.html -> style/templates/explainer.html
  style/src/builder.html   -> style/builder.html
Edit the kit or style/src/*, never the outputs. The Cobalt app itself (src/cobalt.html) does not use the kit."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
st = root / "style"
css = (st / "cobalt-style.css").read_text()
js = (st / "cobalt-style.js").read_text()
assert "</script" not in js.lower() and "</style" not in css.lower()
kit = f"<style>\n{css}</style>\n<script>\n{js}</script>"
jsq = lambda s: json.dumps(s).replace("</", "<\\/")
for src, out in [("showcase.html", "index.html"), ("explainer.html", "templates/explainer.html"), ("builder.html", "builder.html")]:
    s = (st / "src" / src).read_text()
    assert s.count("<!--@KIT-->") == 1, src
    s = s.replace("<!--@KIT-->", kit)
    if "/*@KIT_CSS_JSON*/" in s:
        s = s.replace('/*@KIT_CSS_JSON*/""', jsq(css)).replace('/*@KIT_JS_JSON*/""', jsq(js))
    (st / out).parent.mkdir(parents=True, exist_ok=True)
    (st / out).write_text(s)
    print(f"built style/{out} ({len(s)//1024} KB)")
