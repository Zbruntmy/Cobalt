#!/usr/bin/env python3
"""Build the COBALT app from the single-file COBALT page.
Usage (from the repo root): python3 tools/build.py [path/to/cobalt.html]   (default: src/cobalt.html)
Writes index.html and sw.js to the repo root. The service-worker cache name is a hash of the
built page, so every content change automatically triggers an update on installed phones."""
import sys, hashlib, re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else root / "src/cobalt.html").read_text()
s = src

def rep(a, b):
    global s
    assert s.count(a) == 1, f"build anchor not found exactly once: {a[:60]!r}"
    s = s.replace(a, b)

# --- head: app metadata ---
rep('<title>COBALT · Security+ Study</title>', '''<title>COBALT · Security+ Study</title>
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#0B1220" id="themecolor">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="COBALT">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">''')

# --- feel native: no tap zoom, no iOS input zoom, no rubber-band bleed ---
rep('*{box-sizing:border-box} html,body{margin:0}',
    '*{box-sizing:border-box} html,body{margin:0}\nhtml{-webkit-text-size-adjust:100%;overscroll-behavior-y:none}\nbutton,select,summary,.flip,.pl{touch-action:manipulation}\nselect,textarea{font-size:16px}\n.installbtn{border:1px solid var(--accent);color:var(--accent);background:var(--accent-soft);border-radius:999px;padding:4px 12px;font:500 .72rem var(--f-mono)}')

# --- install button (Android/desktop Chrome) + theme-color sync + service worker ---
rep('<div class="meta"><span>${DECK.length} cards',
    '<div class="meta">${window.__cobaltInstall?`<button class="installbtn" data-act="install">⬇ Install app</button>`:""}<span>${DECK.length} cards')
rep('  if(a==="theme"){', '''  if(a==="install"){const p=window.__cobaltInstall;if(p){p.prompt();p.userChoice.finally(()=>{window.__cobaltInstall=null;render()})}return}
  if(a==="theme"){''')
rep('render();\n})();', '''render();
function syncThemeColor(){const m=document.getElementById("themecolor");if(m)m.content=getComputedStyle(document.documentElement).getPropertyValue("--bg").trim()||"#0B1220"}
syncThemeColor(); new MutationObserver(syncThemeColor).observe(document.documentElement,{attributes:true,attributeFilter:["data-theme"]});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();window.__cobaltInstall=e;if(view==="home")render()});
window.addEventListener("appinstalled",()=>{window.__cobaltInstall=null;if(view==="home")render()});
if("serviceWorker" in navigator&&window.isSecureContext) navigator.serviceWorker.register("sw.js").catch(()=>{});
})();''')

(root / "index.html").write_text(s)
ver = hashlib.sha256(s.encode()).hexdigest()[:10]
sw = (root / "tools/sw.template.js").read_text().replace("__VERSION__", ver)
(root / "sw.js").write_text(sw)
print(f"built index.html ({len(s)//1024} KB), sw.js cache cobalt-{ver}")
