"""Rendert alle 3D-Bilder der App neu. Braucht Playwright mit Chromium und Pillow.
Aufruf im Projektordner, während `python3 -m http.server 8801` läuft: python3 scripts/bilder-rendern.py"""
import base64, io, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
def ab(x): return base64.b64decode(x.split(",")[1])
with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-proxy-server", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); g = b.new_page(); g.on("pageerror", lambda e: print("Fehler", e))
    g.route("**/_leer", lambda r: r.fulfill(body="<body></body>", content_type="text/html")); g.goto("http://localhost:8801/_leer")
    for n in ("produkte", "rezepte"): g.add_script_tag(url=f"/js/{n}.js")
    g.evaluate("import('/scripts/render3d.js').then(m=>{window.R=m})")
    (W / "img/rezepte").mkdir(parents=True, exist_ok=True); (W / "img/icons").mkdir(parents=True, exist_ok=True)
    for r in g.evaluate("REZEPTE.map(r=>r.id)"): (W / f"img/rezepte/{r}.webp").write_bytes(ab(g.evaluate("id=>R.rezept(REZEPTE.find(r=>r.id===id),ZUTATEN)", r)))
    for n in g.evaluate("R.ICONS"): (W / f"img/icons/{n}.webp").write_bytes(ab(g.evaluate("n=>R.icon(n)", n)))
    g2 = b.new_page(); g2.route("**/_leer", lambda r: r.fulfill(body="<body></body>", content_type="text/html")); g2.goto("http://localhost:8801/_leer"); g2.evaluate("import('/js/halle.js').then(async m=>{window.H=m;await m.bereit()})")
    (W / "img/boden.webp").write_bytes(ab(g2.evaluate("H.bodenBild()")))
    for f in ("bro", "minh", "linh"):
        im = Image.open(io.BytesIO(ab(g2.evaluate("f=>H.foto({n:0,figur:f,art:'kopf',frei:1,froh:1,z:f==='bro'?1:3.5},512,512)", f)))); im.resize((192, 192), Image.LANCZOS).save(W / f"img/icons/kopf-{f}.webp", quality=88)
        for n in (0, 25, 50, 75, 100): Image.open(io.BytesIO(ab(g2.evaluate("([f,n])=>H.foto({n,figur:f,art:'klein',frei:1,froh:n>0,z:f==='bro'?1:3.5},720,720)", [f, n])))).resize((360, 360), Image.LANCZOS).save(W / f"img/icons/{f}-{n}.webp", quality=84)
    for name, gr, rand in (("icon-512", 512, 0), ("icon-192", 192, 0), ("icon-180", 180, 0), ("maskable-512", 512, .12)):
        im = Image.open(io.BytesIO(ab(g2.evaluate("H.foto({n:0,figur:'bro',art:'kopf',frei:1,froh:1},1024,1024)")))).convert("RGBA"); k = Image.new("RGB", (1024, 1024), "#2A6BD0"); q = int(1024 * (1 - 2 * rand)); m = im.resize((q, q), Image.LANCZOS); k.paste(m, ((1024 - q) // 2, 1024 - q), m); k.resize((gr, gr), Image.LANCZOS).save(W / f"icons/{name}.png")
    b.close()
