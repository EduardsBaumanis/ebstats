#!/usr/bin/env python3
"""Ātrā kandidātu meklēšana vienam 5 gadu posmam.

    python3 ainavas/meklet.py 1910
    python3 ainavas/meklet.py 1960 --autori "Edgars Iltners" "Rita Valnere"

Četrus avotus pārmeklē vienlaikus un pēc --laiks sekundēm (parasti 75) apstājas, parādot visu,
kas līdz tam atrasts. Rezultāts ir tikai kandidāti: autora tautība, gads, motīvs un tiesības
katram darbam vēl jāpārbauda pēc rules.md. Attēlus skripts nesaglabā.
"""
import argparse
import html
import json
import os
import re
import sys
import threading
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

UA = {"User-Agent": "LandscapeResearch/1.0"}
MIN_PX = 1200  # rules.md: mazākus attēlus kolekcijā nesaglabā
NAV_AINAVA = re.compile(r"portret|\bakts\b|\bfoto\.|vitrāž|plakāt|altār|\bvāks|ex ?libris|portrait|self-", re.I)

AUTORI = {
    1919: ["Jūlijs Feders", "Vilhelms Purvītis", "Janis Rozentāls", "Voldemārs Zeltiņš", "Pēteris Krastiņš",
           "Pēteris Kalve", "Voldemārs Matvejs", "Aleksandrs Romans", "Jāzeps Grosvalds", "Jānis Roberts Tillbergs",
           "Rūdolfs Pērle", "Teodors Ūders", "Konrāds Ubāns", "Ģederts Eliass", "Jēkabs Kazaks", "Ādams Alksnis",
           "Kārlis Brencēns", "Rihards Zariņš"],
    1944: ["Vilhelms Purvītis", "Konrāds Ubāns", "Valdemārs Tone", "Ģederts Eliass", "Jānis Liepiņš",
           "Niklāvs Strunke", "Ludolfs Liberts", "Oto Skulme", "Uga Skulme", "Leo Svemps", "Eduards Kalniņš",
           "Jānis Tīdemanis", "Augusts Annuss", "Kārlis Miesnieks", "Romans Suta", "Aleksandra Beļcova",
           "Jēkabs Kazaks", "Jāzeps Grosvalds"],
    1990: ["Konrāds Ubāns", "Ģederts Eliass", "Eduards Kalniņš", "Leo Svemps", "Edgars Iltners", "Boriss Bērziņš",
           "Indulis Zariņš", "Rita Valnere", "Džemma Skulme", "Biruta Baumane", "Jānis Pauļuks", "Jāzeps Pīgoznis",
           "Edgars Vinters", "Līga Purmale", "Miervaldis Polis", "Imants Vecozols", "Niklāvs Strunke"],
}

rezultati = {}          # avots -> [(ir_attēls, rinda)]
stavoklis = {}          # avots -> teksts
izlaisti = {}            # avots -> cik portretu u. tml. nav parādīts
slegs = threading.Lock()


def pievieno(avots, svars, rinda):
    with slegs:
        if NAV_AINAVA.search(rinda):
            izlaisti[avots] = izlaisti.get(avots, 0) + 1
            return
        saraksts = rezultati.setdefault(avots, [])
        if (svars, rinda) not in saraksts:
            saraksts.append((svars, rinda))


def lasi(url, dati=None, galvenes=None):
    pieprasijums = urllib.request.Request(url, data=dati, headers={**UA, **(galvenes or {})})
    for meginajums in (1, 2, 3):
        try:
            with urllib.request.urlopen(pieprasijums, timeout=15) as atbilde:
                return atbilde.read().decode("utf-8", "replace")
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503) or meginajums == 3:
                raise
            pauze = e.headers.get("Retry-After") or ""
            time.sleep(int(pauze) if pauze.isdigit() else 10 * meginajums)  # ievēro vietnes ierobežojumu
        except TimeoutError:
            if meginajums == 3:
                raise
            time.sleep(2)


def teksts(s):
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]*>", " ", s))).strip()


def vienkarss(s):
    s = unicodedata.normalize("NFKD", s)
    return "".join(c for c in s if not unicodedata.combining(c)).lower()


def gads_der(apraksts, no, lidz):
    """'' = visi gadi posmā, '?' = daļa gadu ārpus posma, None = neder."""
    bez_dzives = re.sub(r"\(\s*(?:dz\.\s*)?1[789]\d\d\s*[–—-]\s*(?:1[89]|20)\d\d\s*\)", " ", apraksts)
    gadi = [int(g) for g in re.findall(r"(?<!\d)(1[89]\d\d|20[0-2]\d)(?!\d)", bez_dzives)]
    if not any(no <= g <= lidz for g in gadi):
        return None
    aptuvens = re.search(r"\b(ap|circa|ca|ne vēlāk)\b", bez_dzives, re.I)
    if aptuvens and (min(gadi) == no or max(gadi) == lidz):
        return "?"  # piem., „ap 1910” var būt arī 1909
    return "" if all(no <= g <= lidz for g in gadi) else "?"


def izmers(platums, augstums):
    garaka = max(platums or 0, augstums or 0)
    return ("DER  " if garaka >= MIN_PX else "mazs ") + f"{platums}x{augstums}", garaka >= MIN_PX


# --- avoti ---------------------------------------------------------------------------------------

def nmkk(autori, no, lidz):
    galvenes = {"Content-Type": "application/json"}
    for n, autors in enumerate(autori, 1):
        stavoklis["NMKK"] = f"{n - 1}/{len(autori)} autori"
        uzvards = vienkarss(autors.split()[-1])
        for lapa in range(12):
            dati = json.dumps({"query": autors, "orderBy": "", "filters": [], "facets": "", "page": lapa}).encode()
            d = json.loads(lasi("https://chat-api.nmkk.lv/search/items", dati, galvenes))
            for i in d["items"]:
                if uzvards not in vienkarss(i.get("allAuthors") or i.get("author") or ""):
                    continue
                if not any("lezniec" in k or "rafika" in k for k in i.get("categoryNames") or []):
                    continue
                datums = i.get("manufacturingDate") or {"dateFrom": i.get("manufacturingDateYear")}
                a = (datums.get("dateFrom") or {}).get("year")
                b = (datums.get("dateTo") or {}).get("year") or a
                aptuvens = i.get("approximateManufacturingDate") or ""
                gadi = f"{a}-{b}" if a and a != b else str(a or aptuvens)
                der = gads_der(f"{a or ''} {b or ''} {aptuvens}", no, lidz)
                if der is None and not (a and a <= no and b >= lidz):
                    continue
                pievieno("NMKK", False, f"{gadi}{'' if der == '' else ' ?'} | {i.get('author')} | {i.get('displayName')} | "
                         f"{i.get('technic') or ''} | {i.get('museumName')} {i.get('internalId')} | "
                         f"https://www.nmkk.lv/prieksmeti/{i['id']}")
            if not d["items"] or (lapa + 1) * len(d["items"]) >= d["totalCount"]:
                break
            time.sleep(0.2)


def makslasvesture(autori, no, lidz):
    uzvardi = [vienkarss(a.split()[-1]) for a in autori]
    turpinat = {}
    while True:
        p = {"action": "query", "list": "allimages", "ailimit": 500, "aiprop": "size|url|comment", "format": "json",
             **turpinat}
        d = json.loads(lasi("https://www.makslasvesture.lv/api.php?" + urllib.parse.urlencode(p)))
        for i in d["query"]["allimages"]:
            apraksts = teksts(i.get("comment") or "")
            if not any(u in vienkarss(i["name"] + " " + apraksts) for u in uzvardi):
                continue
            der = gads_der(apraksts, no, lidz)
            if der is not None:
                px, liels = izmers(i["width"], i["height"])
                pievieno("Latvijas mākslas vēsture", liels, f"{px}{der} | {apraksts[:150]} | {i['descriptionurl']}")
        turpinat = d.get("continue") or (d.get("query-continue") or {}).get("allimages")
        if not turpinat:
            return


def commons(autori, no, lidz):
    kategorijas = ["Google_Art_Project_works_in_Latvian_National_Museum_of_Art"]
    kategorijas += [f"Paintings by {a}" for a in autori] + autori
    uzvardi = [vienkarss(a.split()[-1]) for a in autori]
    for n, k in enumerate(kategorijas, 1):
        stavoklis["Commons"] = f"{n - 1}/{len(kategorijas)} kategorijas"
        p = {"action": "query", "format": "json", "generator": "categorymembers", "gcmtitle": "Category:" + k,
             "gcmtype": "file", "gcmlimit": 200, "prop": "imageinfo", "iiprop": "size|extmetadata",
             "iiextmetadatafilter": "DateTimeOriginal|Artist|LicenseShortName"}
        d = json.loads(lasi("https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(p)))
        if "error" in d:
            raise RuntimeError(d["error"].get("info", "kļūda"))
        for x in d.get("query", {}).get("pages", {}).values():
            i = (x.get("imageinfo") or [{}])[0]
            m = {a: teksts(re.sub(r'<div style="display: ?none;?">.*?</div>', "", b.get("value", "")))
                 for a, b in i.get("extmetadata", {}).items()}
            if not any(u in vienkarss(x["title"] + m.get("Artist", "")) for u in uzvardi):
                continue
            der = gads_der(m.get("DateTimeOriginal", "") + " " + x["title"], no, lidz)
            if der is not None:
                px, liels = izmers(i.get("width"), i.get("height"))
                saite = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(x["title"].replace(" ", "_"))
                pievieno("Commons", liels, f"{px}{der} | {m.get('DateTimeOriginal', '')[:40]} | "
                         f"{m.get('LicenseShortName', '')} | {saite}")
        time.sleep(2)


def enciklopedija(autori, no, lidz):
    karte = lasi("https://enciklopedija.lv/sitemap.xml")
    adreses = re.findall(r"<loc>([^<]*/skirklis/[^<]+)</loc>", karte)
    lapas = []
    for a in autori:
        vardi = set(re.findall(r"[a-z]+", vienkarss(a)))
        for u in adreses:
            slug = vienkarss(urllib.parse.unquote(u.rsplit("/", 1)[-1]))
            if vardi <= set(re.findall(r"[a-z]+", slug)) and u not in lapas:
                lapas.append(u)
    lapas += [u for u in adreses if "/21549-" in u]  # „Glezniecība Latvijā”
    for n, u in enumerate(lapas, 1):
        stavoklis["Nacionālā enciklopēdija"] = f"{n - 1}/{len(lapas)} šķirkļi"
        lapa = lasi(urllib.parse.quote(urllib.parse.unquote(u), safe=":/"))
        for img in re.findall(r"<img[^>]+api/image[^>]+>", lapa):
            fails = re.search(r"[?&;]name=([^&\"]+)", img)
            paraksts = re.search(r'(?:alt|title)="([^"]+)"', img)
            if not fails or not paraksts:
                continue
            paraksts = teksts(html.unescape(paraksts[1]))
            der = gads_der(paraksts, no, lidz)
            if der is not None:
                pievieno("Nacionālā enciklopēdija", True, f"ap 1500 px (pārbaudi){der} | {paraksts[:170]} | {u} | "
                         f"https://enciklopedija.lv/api/image/original?name={html.unescape(fails[1])}")
        time.sleep(0.3)


# --- izpilde -------------------------------------------------------------------------------------

def palaid(nosaukums, funkcija, *arg):
    stavoklis[nosaukums] = "sākts"
    try:
        funkcija(*arg)
        stavoklis[nosaukums] = "pabeigts"
    except Exception as e:  # viens bojāts avots nedrīkst apturēt pārējos
        stavoklis[nosaukums] = f"KĻŪDA ({stavoklis[nosaukums]}): {type(e).__name__}: {str(e)[:120]}"


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("posms", type=int, help="posma pirmais gads, piem., 1910")
    p.add_argument("--autori", nargs="+", help="autori pēc noklusējuma saraksta vietā")
    p.add_argument("--laiks", type=int, default=75, help="laika robeža sekundēs")
    p.add_argument("--viss", action="store_true", help="rādi arī NMKK ierakstus ar neskaidru datējumu")
    a = p.parse_args()
    if a.posms % 5:
        p.error("posms sākas gadā, kas beidzas ar 0 vai 5")
    autori = a.autori or next((v for g, v in AUTORI.items() if a.posms <= g), None)
    if not autori:
        p.error("šim posmam norādi --autori")
    no, lidz = a.posms, a.posms + 4

    sakums = time.monotonic()
    pavedieni = [threading.Thread(target=palaid, args=(n, f, autori, no, lidz), daemon=True)
                 for n, f in (("Commons", commons), ("Nacionālā enciklopēdija", enciklopedija),
                              ("Latvijas mākslas vēsture", makslasvesture), ("NMKK", nmkk))]
    for t in pavedieni:
        t.start()
    for t in pavedieni:
        t.join(max(0, a.laiks - (time.monotonic() - sakums)))

    with slegs:
        print(f"# Kandidāti {no}–{lidz} ({time.monotonic() - sakums:.0f} s)")
        print("'?' = datējums var sniegties ārpus posma. NMKK ir tikai dati, bez attēliem.")
        for avots, stav in list(stavoklis.items()):
            rindas = sorted(rezultati.get(avots, []), key=lambda r: (not r[0], r[1]))
            piezime = "" if stav == "pabeigts" or stav.startswith("KĻŪDA") else "APTURĒTS laika robežas dēļ, "
            slepti = f"; portreti u. tml. nav rādīti: {izlaisti[avots]}" if avots in izlaisti else ""
            print(f"\n## {avots}: {len(rindas)} ({piezime}{stav}{slepti})")
            neskaidri = 0
            for _, rinda in rindas:
                if avots == "NMKK" and " ? | " in rinda and not a.viss:
                    neskaidri += 1
                    continue
                print("- " + rinda)
            if neskaidri:
                print(f"- (vēl {neskaidri} ar neskaidru datējumu; rāda ar --viss)")
    sys.stdout.flush()
    os._exit(0)  # negaidi pavedienus, kas vēl lasa tīklu


if __name__ == "__main__":
    main()
