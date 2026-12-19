"""Atjauno gadu pārskatu no laika skalas un gadu lapām."""
import argparse
import json
import re
import time
from html.parser import HTMLParser
from itertools import groupby
from pathlib import Path

HERE = Path(__file__).resolve().parent
SCALE = HERE.parent / "shared.js"
REPORT = HERE / "gadi.md"


class CardData(HTMLParser):
    block = None
    reading = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if (tag == "script" and self.block is None and attrs.get("id") == "cardData"
                and attrs.get("type") == "application/json"):
            self.reading = True
            self.block = ""

    def handle_endtag(self, tag):
        if tag == "script":
            self.reading = False

    def handle_data(self, data):
        if self.reading:
            self.block += data


def usable(page, year):
    parser = CardData()
    try:
        parser.feed(page.read_text(encoding="utf-8"))
        parser.close()
        data = json.loads(parser.block or "")
    except ValueError:
        return False
    return (isinstance(data, dict) and data.get("year") == year
            and all(isinstance(data.get(key), list) and len(data[key]) == 3
                    for key in ("artifacts", "testimonies")))


def ranges(years):
    parts = []
    for _, group in groupby(enumerate(years), lambda pair: pair[1] - pair[0]):
        run = [year for _, year in group]
        parts.append(str(run[0]) if len(run) == 1 else f"{run[0]}–{run[-1]}")
    return ", ".join(parts) or "—"


def report():
    scale = SCALE.read_text(encoding="utf-8")
    limits = dict(re.findall(r"\b(ANCIENT|SERF|MAXY)\s*=\s*(\d+)", scale))
    ancient, start, end = (int(limits[key]) for key in ("ANCIENT", "SERF", "MAXY"))
    lines = ["# Laika līnijas gadu pārskats", ""]
    for title, years in [("Pamata periods", range(start, end + 1)),
                         ("Papildu periods ar aptuveniem datiem", range(ancient, start))]:
        missing, broken = [], []
        for year in years:
            page = HERE / f"{year}.html"
            if not page.is_file():
                missing.append(year)
            elif not usable(page, year):
                broken.append(year)

        ready = len(years) - len(missing) - len(broken)
        lines += [f"## {title} ({years[0]}–{years[-1]})", "",
                  f"**Trūkst {len(missing)}** · Ielādējamas lapas **{ready} no {len(years)}** · Jālabo **{len(broken)}**", ""]
        if missing:
            lines += [f"Trūkstošie gadi — **{ranges(missing)}**.", ""]
        if broken:
            links = ", ".join(f"[{year}]({year}.html)" for year in broken)
            lines += [f"Jālabo `cardData` — {links}.", ""]
        if missing and years.start == start:
            lines += [f"Pirmais trūkstošais fails ir `{missing[0]}.html`.", "",
                      "| Desmitgade | Trūkstošie gadi | Skaits |", "|---|---|---:|"]
            for decade, group in groupby(missing, lambda year: year // 10 * 10):
                items = list(group)
                lines.append(f"| {decade}–{decade+9} | {', '.join(map(str, items))} | {len(items)} |")
            lines.append("")

    lines += ["## Kā atjaunot pārskatu", "",
              "Pārskatu ģenerē [gadi.py](gadi.py). No projekta saknes palaid `python3 \"laika linija/gadi.py\"`.",
              "Ar `--watch` pārskats atjaunojas automātiski, kamēr komanda darbojas. Manuālie labojumi tiks pārrakstīti.", "",
              "Gadu robežas nosaka [shared.js](../shared.js). Ielādējamai lapai vajadzīgs nolasāms `cardData` ar pareizo gadu, trim artefaktiem un trim liecībām.",
              "Avotu un satura kvalitāti vērtē atsevišķi. Skatīt [izpētes noteikumus](NOTEIKUMI.md) un [auditu](audit.md)."]
    return "\n".join(lines) + "\n"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--watch", action="store_true", help="Sekot gadu lapu izmaiņām.")
    args = parser.parse_args()
    previous = None
    while True:
        files = [SCALE, *HERE.glob("[0-9]*.html")]
        try:
            state = {p: p.stat().st_mtime_ns for p in files}
            text = report() if state != previous or not REPORT.exists() else None
        except FileNotFoundError as error:
            if not args.watch or error.filename == str(SCALE):
                raise
            continue
        if text is not None:
            if not REPORT.exists() or REPORT.read_text(encoding="utf-8") != text:
                REPORT.write_text(text, encoding="utf-8")
                print("Atjaunots gadi.md", flush=True)
            previous = state
        if not args.watch:
            break
        time.sleep(2)


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
