"""Rendert die Standbilder der 3D-Übungen: img/gross (ganzes Gerät, Trainingsansicht) und img/uebungen (nah dran, kleine Vorschau).
Braucht Playwright mit Chromium, Pillow und numpy. Im Projektordner, während `python3 -m http.server 8801` läuft:
python3 scripts/uebungen-rendern.py [Zielordner] [Übung ...]"""
import base64, io, pathlib, sys
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
ZIEL = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else W / "img"
NUR = sys.argv[2:]
# Welcher Moment der Bewegung am meisten zeigt: 0 Start, 1 Ende der Anstrengung
U = {"latzug": 1, "latzug_eng": 1, "klimmzug": .6, "rad": .2, "crosstrainer": .3, "deadbug": .25, "beinpresse": .35, "goblet": 0, "kniebeuge": .05, "rdl": .05, "ausfallschritt": 0, "hyperextension": .6, "beinstrecker": .85, "beinbeuger": .7,
     "beinbeuger_liegend": .8, "crunch_matte": 1, "crunch_masch": .8, "seitheben": .9, "curls": .7, "kabelcurls": .75, "butterfly_rev": 1, "facepull": 1, "rudern_kh": 1, "tbar": 1, "rudern_eng": .8, "rudern_masch": 1, "liegestuetz": .6,
     "waden_stehend": 1, "trizeps_seil": .9, "trizeps_stange": .8, "ueberzug": .4}
LEER = """<script>process={env:{}}</script><script type="importmap">{"imports":{"three":"/scripts/three.module.min.js"}}</script><body></body>"""


def weich(im, rand=.07):
    """Schatten laufen zum Bildrand weich aus, damit keine gerade Kante zu sehen ist"""
    a = np.asarray(im).astype(np.float32); h, w = a.shape[:2]; x = np.minimum(np.arange(w), np.arange(w)[::-1]) / (w * rand); y = np.minimum(np.arange(h), np.arange(h)[::-1]) / (h * rand)
    r = np.clip(np.minimum(x[None, :], y[:, None]), 0, 1); r = r * r * (3 - 2 * r); schatten = a[..., 3] <= 92; a[..., 3] = np.where(schatten, a[..., 3] * r, a[..., 3]); return Image.fromarray(a.round().astype(np.uint8), "RGBA")


with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-proxy-server", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); g = b.new_page(); g.on("pageerror", lambda e: print("Fehler", e))
    g.route("**/_leer", lambda r: r.fulfill(body=LEER, content_type="text/html")); g.goto("http://localhost:8801/_leer"); g.evaluate("import('/web/src/lib/drei/figur.js').then(m=>{window.F=m})")
    for art, ordner, gross, klein in (("ganz", "gross", 1280, 640), ("nah", "uebungen", 800, 200)):
        (ZIEL / ordner).mkdir(parents=True, exist_ok=True)
        for k in g.evaluate("F.ALLE"):
            if NUR and k not in NUR: continue
            x = g.evaluate("([k,u,g,a])=>F.standbild(k,u,g,g,a)", [k, U.get(k, .7), gross, art]); im = Image.open(io.BytesIO(base64.b64decode(x.split(",")[1]))).convert("RGBA").resize((klein, klein), Image.LANCZOS)
            (weich(im) if art == "ganz" else im).save(ZIEL / ordner / f"{k}.webp", quality=82, method=6)
    b.close()
