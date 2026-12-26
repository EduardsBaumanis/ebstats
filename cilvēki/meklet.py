#!/usr/bin/env python3
"""Ātrā portretu, sadzīves darbu un fotogrāfiju meklēšana vienam 5 gadu posmam.

    python3 cilvēki/meklet.py 1910
    python3 cilvēki/meklet.py 1960 --autori "Edgars Iltners" "Rita Valnere"

Izmanto ../ainavas/meklet.py avotus, bet rāda darbus ar cilvēkiem, nevis ainavas. „mazs” attēls (zem 1200 px) der tikai tad,
ja labāka nav. Rezultāts ir tikai kandidāti: autora tautība, gads, attēlotais cilvēks un tiesības vēl jāpārbauda pēc rules.md.
Attēlus skripts nesaglabā.
"""
import importlib.util
import json
import pathlib
import re
import sys
import threading
import time

sys.dont_write_bytecode = True  # neatstāj __pycache__ mapē ainavas/
CELS = pathlib.Path(__file__).resolve().parent.parent / "ainavas" / "meklet.py"
spec = importlib.util.spec_from_file_location("ainavu_meklet", CELS)
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

NEDER = re.compile(r"\bainava|landscape|\bfreska|klusā daba|still life|\bakts\b|vitrāž|plakāt|\bvāks|ex ?libris", re.I)

# Papildina ainavu sarakstu ar portretistiem un figurālistiem; autora tautību vienmēr pārbaudi pēc rules.md.
PAPILDUS = {
    1919: ["Kārlis Hūns", "Jānis Staņislavs Roze", "Ansis Cīrulis"],
    1944: ["Kārlis Padegs", "Ansis Cīrulis", "Jānis Roberts Tillbergs", "Sigismunds Vidbergs"],
    1990: ["Maija Tabaka", "Leo Kokle", "Ilmārs Blumbergs"],
    2029: ["Ritums Ivanovs", "Kaspars Zariņš", "Vija Zariņa", "Helēna Heinrihsone", "Frančeska Kirke",
           "Maija Tabaka", "Miervaldis Polis", "Līga Purmale", "Imants Lancmanis"],
}

# Ainavisti un klusās dabas meistari: bez viņiem Commons paspēj pārmeklēt vairāk portretistu.
IZLAIST = {"Jūlijs Feders", "Vilhelms Purvītis", "Voldemārs Zeltiņš", "Pēteris Kalve", "Rūdolfs Pērle",
           "Eduards Kalniņš", "Jāzeps Pīgoznis", "Edgars Vinters", "Imants Vecozols"}


FOTOGRAFI = {
    1919: ["Mārtiņš Buclers", "Jānis Rieksts", "Roberts Johansons", "Mārtiņš Lapiņš", "Vilis Rīdzenieks"],
    1944: ["Vilis Rīdzenieks", "Roberts Johansons", "Mārtiņš Lapiņš", "Jānis Rieksts", "Mārtiņš Buclers"],
    1990: ["Gunārs Binde", "Egons Spuris", "Zenta Dzividzinska", "Uldis Briedis", "Gvido Kajons", "Andrejs Grants",
           "Inta Ruka", "Jānis Kreicbergs", "Aivars Liepiņš"],
    2029: ["Inta Ruka", "Andrejs Grants", "Aivars Liepiņš", "Uldis Briedis", "Arnis Balčus", "Alnis Stakle",
           "Iveta Vaivode"],
}


def pievieno(avots, svars, rinda):
    if NEDER.search(rinda):
        return
    with m.slegs:
        saraksts = m.rezultati.setdefault(avots, [])
        if (svars, rinda) not in saraksts:
            saraksts.append((svars, rinda))


def nmkk_foto(fotografi, no, lidz):
    for n, autors in enumerate(fotografi):
        m.stavoklis["NMKK foto"] = f"{n}/{len(fotografi)} fotogrāfi"
        uzvards = m.vienkarss(autors.split()[-1])
        for lapa in range(6):
            dati = json.dumps({"query": autors, "orderBy": "", "filters": [], "facets": "", "page": lapa}).encode()
            d = json.loads(m.lasi("https://chat-api.nmkk.lv/search/items", dati, {"Content-Type": "application/json"}))
            for i in d["items"]:
                if uzvards not in m.vienkarss(i.get("allAuthors") or i.get("author") or ""):
                    continue
                if not any(re.search("foto|diapoz|audio-viz|pastkart", k, re.I) for k in i.get("categoryNames") or []):
                    continue
                datums = i.get("manufacturingDate") or {"dateFrom": i.get("manufacturingDateYear")}
                a, b = ((datums.get(k) or {}).get("year") for k in ("dateFrom", "dateTo"))
                nosaukums, aptuvens = i.get("displayName") or "", i.get("approximateManufacturingDate") or ""
                der = m.gads_der(f"{a or ''} {b or ''} {aptuvens} {nosaukums}", no, lidz)
                if der is not None:
                    pievieno("NMKK foto", der == "", f"{a or aptuvens or 'gads nosaukumā'}{'' if der == '' else ' (gads neskaidrs)'} | "
                             f"{autors} | {nosaukums[:140]} | {i.get('museumName')} {i.get('internalId')} | "
                             f"https://www.nmkk.lv/prieksmeti/{i['id']}")
            if not d["items"] or (lapa + 1) * len(d["items"]) >= d["totalCount"]:
                break
            time.sleep(0.2)


def enciklopedija_un_foto(autori, no, lidz):
    """NMKK fotogrāfijas meklē vienlaikus ar enciklopēdiju; --autori attiecas arī uz fotogrāfiem."""
    noklusets = any(autori is v for v in m.AUTORI.values())
    fotografi = next(v for g, v in FOTOGRAFI.items() if no <= g) if noklusets else autori
    foto = threading.Thread(target=m.palaid, args=("NMKK foto", nmkk_foto, fotografi, no, lidz), daemon=True)
    if no >= 1840:
        foto.start()
    try:
        enciklopedija(autori, no, lidz)
    finally:
        if no >= 1840:
            foto.join()


enciklopedija = m.enciklopedija
m.enciklopedija = enciklopedija_un_foto
m.__doc__ = __doc__
m.pievieno = pievieno
m.AUTORI = {g: [a for a in dict.fromkeys(PAPILDUS[g] + m.AUTORI.get(g, [])) if a not in IZLAIST]
            for g in sorted(PAPILDUS)}

if __name__ == "__main__":
    m.main()
