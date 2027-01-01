"""Rendert die Hauptfigur als fertige Bilder: je Figur 11 Stufen, dazu Gesichter, Bauch und Jubelpose.
Braucht Playwright mit Chromium und Pillow. Im Projektordner, während `python3 -m http.server 8801` läuft:
python3 scripts/figur-rendern.py [Zielordner]"""
import base64, io, json, pathlib, sys
from PIL import Image, ImageChops, ImageFilter
from playwright.sync_api import sync_playwright
W = pathlib.Path(__file__).resolve().parent.parent
ZIEL = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else W / "img/figur"
B, H, S = 640, 800, 2
STUFEN = [0] if "--probe" in sys.argv else list(range(0, 101, 10))
def rect(a, b):
    """Bereich, in dem sich zwei Bilder unterscheiden"""
    d = ImageChops.difference(a.convert("RGBA"), b.convert("RGBA")).convert("RGB").convert("L").point(lambda v: 255 if v > 14 else 0)
    return d.getbbox()
def main():
    ZIEL.mkdir(parents=True, exist_ok=True); karte = {}
    with sync_playwright() as p:
        br = p.chromium.launch(args=["--no-proxy-server", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); g = br.new_page(); g.on("pageerror", lambda e: print("Fehler", e))
        g.route("**/_leer", lambda r: r.fulfill(body="<body></body>", content_type="text/html")); g.goto("http://localhost:8801/_leer"); g.evaluate("import('/scripts/halle.js').then(async m=>{window.H=m;await m.bereit()})")
        def bild(**o):
            x = g.evaluate("([o,w,h])=>H.sprite(o,w,h)", [o, B * S, H * S]); return Image.open(io.BytesIO(base64.b64decode(x.split(",")[1]))).convert("RGBA").resize((B, H), Image.LANCZOS)
        for f in ("bro", "minh", "linh"):
            karte[f] = {}
            for n in STUFEN:
                ruhe = bild(figur=f, n=n); ruhe.save(ZIEL / f"{f}-{n}.webp", quality=84, method=6)
                bild(figur=f, n=n, pose="jubel").save(ZIEL / f"{f}-{n}-jubel.webp", quality=82, method=6)
                v = [bild(figur=f, n=n, gesicht=x) for x in ("zu", "hoch", "lach")]; r = [rect(ruhe, x) for x in v]
                x0, y0, x1, y1 = (min(a[0] for a in r) - 4, min(a[1] for a in r) - 4, max(a[2] for a in r) + 4, max(a[3] for a in r) + 4)
                s = Image.new("RGBA", ((x1 - x0) * 3, y1 - y0))
                for i, x in enumerate(v): s.paste(x.crop((x0, y0, x1, y1)), (i * (x1 - x0), 0))
                s.save(ZIEL / f"{f}-{n}-gesicht.webp", quality=86, method=6)
                t = 1 - n / 100; cx, cy, rx, ry = B / 2, H * (.6 - .01 * t), B * (.1 + .13 * t), H * (.07 + .065 * t); bx = [int(cx - rx), int(cy - ry), int(cx + rx), int(cy + ry)]; m = Image.new("L", (bx[2] - bx[0], bx[3] - bx[1])); px = m.load()
                for yy in range(m.height):
                    for xx in range(m.width):
                        d = ((xx / m.width * 2 - 1) ** 2 + (yy / m.height * 2 - 1) ** 2) ** .5; u = max(0, min(1, (1 - d) / .55)); px[xx, yy] = int(255 * u * u * (3 - 2 * u))
                c = ruhe.crop(bx); c.putalpha(ImageChops.multiply(c.getchannel("A"), m)); c.save(ZIEL / f"{f}-{n}-bauch.webp", quality=80, method=6)
                pc = lambda q: [round(q[0] / B * 100, 2), round(q[1] / H * 100, 2), round((q[2] - q[0]) / B * 100, 2), round((q[3] - q[1]) / H * 100, 2)]
                karte[f][n] = {"g": pc((x0, y0, x1, y1)), "b": pc(bx)}
        br.close()
    (W / "js/figur-karte.js").write_text("/* Lage von Bauch und Gesicht je Stufe in Prozent, erzeugt von scripts/figur-rendern.py */\nconst FIGUR_KARTE = " + json.dumps(karte, separators=(",", ":")) + ";\n")
main()
