"""Lädt die Wochenpläne der Mensa Campus Rotenbühl (htwcrb) als PDF und schreibt data/mensa.json.
Alte Wochen liefert das Studierendenwerk leer aus, deshalb kommt das Archiv von OpenMensa (Mensa HTW Saar Rotenbühl, Nr. 829).
Quelle: Studierendenwerk Saarland. Aufruf: python scripts/mensa.py [--jahr]
--jahr füllt fehlende Tage des ganzen Jahres auf, sonst nur die letzten und kommenden Tage."""
import datetime as dt, io, json, pathlib, re, sys, time, urllib.request
import pdfplumber

URL = "https://www.stw-saarland.de/php/generate_pdf.php?location=htwcrb&kw={}"
DATEN = pathlib.Path(__file__).resolve().parent.parent / "data"
TAG = re.compile(r"\b(?:Mo|Di|Mi|Do|Fr)[a-z]*\.?,?\s*\(?(\d{2})\.(\d{2})\.(\d{4})\)?")
LINIE = re.compile(r"^(Menü\s*\d+|Wahlessen|Tagesessen|Mensacaf[eé]|Vegan(?:es Menü)?|Aktion|Komplettmenü|Vollwert|Salatbuffet|Wok|Grill|Pizza|Pasta)\b[\s:.-]*", re.I)
PREIS = re.compile(r"(?:\b[SBGM]\s*:?\s*)?\d{1,2},\d{2}\s*€?|€|\b(?:Studierende|Mitarbeitende|Bedienstete|Gäste)\b\s*:?", re.I)
KENN = re.compile(r"\((?:[A-ZÄÖÜa-zäöü]{0,2}\d{0,2}\s*,\s*)*[A-ZÄÖÜa-zäöü]{0,2}\d{0,2}\s*,?\)")
WEG = re.compile(r"^(Speiseplan|Änderungen|Allergen|Zusatzstoff|Kennzeich|Seite|Stand|Kurzfristige|Wir wünschen|Powered by|Guten Appetit|www\.|Alle Preise|KW\s*\d|\d{2}\.\d{2}\.\d{4})", re.I)
BEILAGE = re.compile(r"kartoffel(?!.*(pfanne|suppe|gratin|gulasch|auflauf|tasche))|^reis\b|basmati|nudel(?!.*(pfanne|mit ))|spätzle|salat(?!.*(bowl|wurst))|dressing|dessert|^obst|pudding|quark|joghurt|^gemüse$|pommes|couscous|brötchen|dip$|soße$|sauce$|^mit |^dazu ", re.I)


def putzen(z):
    z = KENN.sub("", PREIS.sub("", z))
    return re.sub(r"\s+", " ", z).strip(" ,;:|/-•*")


def gerichte(text):
    aus, akt, linie = [], None, ""
    for roh in text.splitlines():
        z = putzen(TAG.sub("", roh))
        m = LINIE.match(z)
        if m:
            linie, akt, z = m.group(1), None, z[m.end():].strip()
        if len(z) < 3 or WEG.match(z) or re.search(r"geschlossen|kein Angebot", z, re.I):
            continue
        if akt and (z[0].islower() or akt["_offen"]):          # umgebrochene Zeile
            ziel = akt["b"] if akt["b"] else None
            if ziel: ziel[-1] += " " + z
            else: akt["n"] += " " + z
        elif akt and BEILAGE.search(z):
            akt["b"] += [t.strip() for t in re.split(r",(?!\d)", z) if len(t.strip()) > 2]
        else:
            akt = {"l": linie, "n": z, "b": []}
            aus.append(akt)
        akt["_offen"] = z.endswith((" mit", " und", " in", ",", "-"))
    return [{k: v for k, v in g.items() if k != "_offen" and v} for g in aus]


def lesen(daten):
    """Erkennt Tabellen mit Tagen als Zeilen oder Spalten, sonst reinen Fließtext."""
    tage, volltext, lage = {}, "", {}
    add = lambda m, t: tage.setdefault("-".join(m.group(3, 2, 1)), []).append(t)
    with pdfplumber.open(io.BytesIO(daten)) as pdf:
        for seite in pdf.pages:
            volltext += (seite.extract_text() or "") + "\n"
            lage.update(nach_position(seite) or {})
            for tab in seite.extract_tables():
                spalten, letzter = {}, None
                for zeile in tab:
                    zellen = [c or "" for c in zeile]
                    treffer = {i: m for i, c in enumerate(zellen) if (m := TAG.search(c))}
                    if len(treffer) >= 2:
                        spalten = treffer
                        for i, m in treffer.items():
                            add(m, zellen[i])
                    elif spalten:
                        kopf = zellen[0] if 0 not in spalten else ""
                        for i, m in spalten.items():
                            if i < len(zellen): add(m, kopf.replace("\n", " ") + "\n" + zellen[i])
                    else:
                        letzter = next(iter(treffer.values()), letzter)
                        if letzter: add(letzter, "\n".join(zellen))
    plan = {d: gerichte("\n".join(t)) for d, t in tage.items()}
    if not any(plan.values()):
        plan = lage
    if not any(plan.values()) and not lage:
        funde = [m for m in TAG.finditer(volltext)]
        for i, m in enumerate(funde):
            ende = funde[i + 1].start() if i + 1 < len(funde) else len(volltext)
            plan["-".join(m.group(3, 2, 1))] = gerichte(volltext[m.end():ende])
    return {d: g for d, g in plan.items() if g}, volltext


def nach_position(seite):
    """Tage stehen nebeneinander, aber ohne Tabellenlinien: Wörter nach ihrer Position den Tagen zuordnen."""
    zeilen = {}
    for w in seite.extract_words():
        zeilen.setdefault(round(w["top"] / 3), []).append(w)
    for y in sorted(zeilen):
        z = sorted(zeilen[y], key=lambda w: w["x0"])
        kopf = [(w["x0"], w["text"]) for w in z if re.search(r"\d{2}\.\d{2}\.\d{4}", w["text"])]
        if len(kopf) < 2 or not re.match(r"(Mo|Di|Mi|Do|Fr)", z[0]["text"]):
            continue
        tage = [re.search(r"(\d{2})\.(\d{2})\.(\d{4})", t) for _, t in kopf]
        xs = [w["x0"] for w in z if re.match(r"(Mo|Di|Mi|Do|Fr)", w["text"])]
        if len(xs) != len(tage):
            continue
        text = {i: [] for i in range(len(xs))}
        for y2 in sorted(k for k in zeilen if k > y):
            zeile = sorted(zeilen[y2], key=lambda w: w["x0"])
            if WEG.match(" ".join(w["text"] for w in zeile)):
                continue
            for i, x in enumerate(xs):
                ende = xs[i + 1] - 3 if i + 1 < len(xs) else 1e9
                teil = [w["text"] for w in zeile if (x - 3 if i else -1) <= w["x0"] < ende]
                if teil: text[i].append(" ".join(teil))
        return {"-".join(m.group(3, 2, 1)): gerichte("\n".join(text[i])) for i, m in enumerate(tage)}
    return None


def name_putzen(n):
    n = re.sub(r"(KlimaTeller|Leicht und Gesund|Veggie Day)\s*:\s*|[-–]?\s*„?Rettet die Knolle“?\s*:?", "", n)
    return putzen(re.sub(r"\s*\((?:enthält|geschwefelt|mit |aus biolog)[^)]*\)", "", n, flags=re.I))


def beilagen(notes):
    aus = []
    for x in notes or []:
        if x.lower().startswith("dazu "):                      # "mit Farbstoff" usw. sind Kennzeichnungen
            b = re.sub(r"^(?:(?:dazu|und|mit)\s+)+", "", name_putzen(x), flags=re.I)
            if len(b) > 2 and b not in aus: aus.append(b)
    return aus


API = "https://openmensa.org/api/v2/canteens"


def hole(url):
    r = urllib.request.Request(url, headers={"User-Agent": "FORM-App (privat, github.com/lukas21-byte/App-fiti)", "Accept": "application/json"})
    return json.loads(urllib.request.urlopen(r, timeout=30).read())


def openmensa(nr, bekannt, ganz):
    heute = dt.date.today()
    start = dt.date(heute.year, 1, 1) if ganz else heute - dt.timedelta(7)
    tage, seite = [], 1
    while seite < 20:
        l = hole(f"{API}/{nr}/days?start={start}&limit=100&page={seite}")
        tage += [t["date"] for t in l if not t.get("closed")]
        if len(l) < 100: break
        seite += 1
    plan = {}
    for d in sorted(set(tage)):
        if d in bekannt and d < str(heute): continue
        try:
            ml = hole(f"{API}/{nr}/days/{d}/meals")
        except Exception as e:
            print(f"OpenMensa {d}: {type(e).__name__}: {e}"); continue
        g = []
        for m in ml:
            n = name_putzen(m["name"])
            if len(n) > 2 and not re.search(r"geschlossen|Hülsenfrüchtewoche$|siehe Aushang", n, re.I):
                b = beilagen(m.get("notes"))
                g.append({k: v for k, v in {"l": m.get("category", ""), "n": n, "b": b}.items() if v})
        if g: plan[d] = g
        time.sleep(.6)
    return plan


def main():
    heute = dt.date.today()
    datei = DATEN / "mensa.json"
    alt = json.loads(datei.read_text("utf-8")) if datei.exists() else {"tage": {}}
    alt.pop("archiv", None)
    ganz = "--jahr" in sys.argv
    kws = sorted({heute.isocalendar()[1], (heute + dt.timedelta(7)).isocalendar()[1]})
    probe, neu, fehler = "", 0, 0
    for kw in kws:
        try:
            r = urllib.request.Request(URL.format(kw), headers={"User-Agent": "FORM-App (privat, github.com/lukas21-byte/App-fiti)"})
            daten = urllib.request.urlopen(r, timeout=30).read()
            if daten[:4] != b"%PDF":
                print(f"KW {kw}: kein PDF"); continue
            plan, text = lesen(daten)
            if plan or not probe: probe = text
            alt["tage"].update(plan); neu += len(plan)
            print(f"KW {kw}: {len(plan)} Tage")
        except Exception as e:
            fehler += 1; print(f"KW {kw}: {type(e).__name__}: {e}")
        time.sleep(2)
    try:
        plan = openmensa(829, alt["tage"], ganz)
        alt["tage"].update(plan); neu += len(plan)
        print(f"OpenMensa Rotenbühl: {len(plan)} Tage")
    except Exception as e:
        fehler += 1; print(f"OpenMensa: {type(e).__name__}: {e}")
    if not neu:
        print("Kein Speiseplan gefunden (Ferien oder geänderte Seite). Alte Daten bleiben.")
        sys.exit(1 if fehler > len(list(kws)) else 0)
    alt["stand"] = heute.strftime("%d.%m.%Y")
    alt["quelle"] = "https://www.stw-saarland.de/gastro/htw-campus-rotenbuehl/"
    alt["tage"] = dict(sorted(alt["tage"].items()))
    datei.write_text(json.dumps(alt, ensure_ascii=False, indent=1), "utf-8")
    (DATEN / "mensa-probe.txt").write_text(probe, "utf-8")   # Rohtext, falls das Auslesen hakt


if __name__ == "__main__":
    main()
