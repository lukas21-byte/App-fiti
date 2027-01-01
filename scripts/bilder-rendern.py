"""Rendert die Rezeptbilder in 3D. Braucht Playwright mit Chromium.
Aufruf im Projektordner, während `python3 -m http.server 8801` läuft: python3 scripts/bilder-rendern.py"""
import base64, pathlib
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
def ab(x): return base64.b64decode(x.split(",")[1])
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-proxy-server", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); g = b.new_page(); g.on("pageerror", lambda e: print("Fehler", e))
    g.route("**/_leer", lambda r: r.fulfill(body="<body></body>", content_type="text/html")); g.goto("http://localhost:8801/_leer")
    g.evaluate("async()=>{const j=n=>fetch(`/web/src/daten/${n}.json`).then(r=>r.json());window.ZUTATEN=await j('zutaten');window.REZEPTE=await j('rezepte')}")
    g.evaluate("import('/scripts/render3d.js').then(m=>{window.R=m})")
    (W / "img/rezepte").mkdir(parents=True, exist_ok=True)
    for r in g.evaluate("REZEPTE.map(r=>r.id)"): (W / f"img/rezepte/{r}.webp").write_bytes(ab(g.evaluate("id=>R.rezept(REZEPTE.find(r=>r.id===id),ZUTATEN)", r)))
    b.close()
