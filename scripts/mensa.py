"""Lädt die Wochenpläne der Mensa Campus Rotenbühl (htwcrb) als PDF und schreibt data/mensa.json.
Quelle: Studierendenwerk Saarland. Aufruf: python scripts/mensa.py [--jahr]
--jahr holt alle Wochen des Jahres, sonst nur die aktuelle und die nächste."""
import datetime as dt, io, json, pathlib, re, sys, time, urllib.request
import pdfplumber

URL = "https://www.stw-saarland.de/php/generate_pdf.php?location=htwcrb&kw={}"
DATEN = pathlib.Path(__file__).resolve().parent.parent / "data"
TAG = re.compile(r"\b(?:Mo|Di|Mi|Do|Fr)[a-z]*\.?,?\s*\(?(\d{2})\.(\d{2})\.(\d{4})\)?")
LINIE = re.compile(r"^(Menü\s*\d+|Wahlessen|Tagesessen|Mensacaf[eé]|Vegan(?:es Menü)?|Aktion|Komplettmenü|Vollwert|Salatbuffet|Wok|Grill|Pizza|Pasta)\b[\s:.-]*", re.I)
PREIS = re.compile(r"(?:\b[SBGM]\s*:?\s*)?\d{1,2},\d{2}\s*€?|€|\b(?:Studierende|Mitarbeitende|Bedienstete|Gäste)\b\s*:?", re.I)
KENN = re.compile(r"\((?:[A-ZÄÖÜa-zäöü]{0,2}\d{0,2}\s*,\s*)*[A-ZÄÖÜa-zäöü]{0,2}\d{0,2}\s*,?\)")
WEG = re.compile(r"^(Speiseplan|Änderungen|Allergen|Zusatzstoff|Kennzeich|Seite|Stand|Guten Appetit|www\.|Alle Preise|KW\s*\d|\d{2}\.\d{2}\.\d{4})", re.I)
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
    tage, volltext = {}, ""
    add = lambda m, t: tage.setdefault("-".join(m.group(3, 2, 1)), []).append(t)
    with pdfplumber.open(io.BytesIO(daten)) as pdf:
        for seite in pdf.pages:
            volltext += (seite.extract_text() or "") + "\n"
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
        funde = [m for m in TAG.finditer(volltext)]
        for i, m in enumerate(funde):
            ende = funde[i + 1].start() if i + 1 < len(funde) else len(volltext)
            plan["-".join(m.group(3, 2, 1))] = gerichte(volltext[m.end():ende])
    return {d: g for d, g in plan.items() if g}, volltext


def main():
    heute = dt.date.today()
    datei = DATEN / "mensa.json"
    alt = json.loads(datei.read_text("utf-8")) if datei.exists() else {"tage": {}}
    ganz = "--jahr" in sys.argv or not alt["tage"]
    kws = range(1, 54) if ganz else sorted({heute.isocalendar()[1], (heute + dt.timedelta(7)).isocalendar()[1]})
    probe, neu, fehler = "", 0, 0
    for kw in kws:
        try:
            r = urllib.request.Request(URL.format(kw), headers={"User-Agent": "FORM-App (privat, github.com/lukas21-byte/App-fiti)"})
            daten = urllib.request.urlopen(r, timeout=30).read()
            if daten[:4] != b"%PDF":
                print(f"KW {kw}: kein PDF"); continue
            plan, text = lesen(daten)
            if plan: probe = text
            alt["tage"].update(plan); neu += len(plan)
            print(f"KW {kw}: {len(plan)} Tage")
        except Exception as e:
            fehler += 1; print(f"KW {kw}: {type(e).__name__}: {e}")
        time.sleep(2)
    if not neu:
        print("Kein Speiseplan gefunden (Ferien oder geänderte Seite). Alte Daten bleiben.")
        sys.exit(1 if fehler == len(list(kws)) else 0)
    alt["stand"] = heute.strftime("%d.%m.%Y")
    alt["quelle"] = "https://www.stw-saarland.de/gastro/htw-campus-rotenbuehl/"
    alt["tage"] = dict(sorted(alt["tage"].items()))
    datei.write_text(json.dumps(alt, ensure_ascii=False, indent=1), "utf-8")
    (DATEN / "mensa-probe.txt").write_text(probe, "utf-8")   # Rohtext, falls das Auslesen hakt


if __name__ == "__main__":
    main()
