"""Pārbauda gada lapu un laika līnijas kartīšu attēlu ceļus bez tīkla piekļuves."""

import json
import re
from html.parser import HTMLParser
from pathlib import Path


ROOT = Path(__file__).resolve().parent


class YearPage(HTMLParser):
    def __init__(self):
        super().__init__()
        self.images = []
        self.links = []
        self.card_data = ""
        self.in_cards = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "img":
            self.images.append(attrs.get("src") or "")
        elif tag == "a" and (attrs.get("href") or "").startswith("atteli/"):
            self.links.append(attrs["href"])
        elif tag == "script":
            self.in_cards = attrs.get("id") == "cardData"

    def handle_data(self, data):
        if self.in_cards:
            self.card_data += data

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_cards = False


def check(path):
    page = YearPage()
    page.feed(path.read_text(encoding="utf-8"))
    page.close()
    for src in sorted(set(page.images + page.links)):
        if not re.fullmatch(rf"atteli/{path.stem}-[123](?:-[a-z0-9-]+)?\.[a-z0-9]+", src):
            yield f"Nederīgs attēla ceļš {src!r}"
        elif not (ROOT / src).is_file() or not (ROOT / src).stat().st_size:
            yield f"Trūkst faila vai tas ir tukšs {src}"

    try:
        cards = json.loads(page.card_data)["artifacts"]
    except (ValueError, KeyError, TypeError):
        yield "Neizdevās nolasīt artefaktus no cardData"
        return
    if not isinstance(cards, list) or len(cards) != 3:
        yield "Gaidīti trīs artefakti"
        return
    for slot, card in enumerate(cards, 1):
        if not isinstance(card, dict):
            yield f"A{slot} kartītes dati nav derīgi"
            continue
        if card.get("conf") == "none" and not card.get("img"):
            continue
        prefix = f"atteli/{path.stem}-{slot}."
        matches = [src for src in page.images if src.startswith(prefix)]
        if len(matches) != 1 or card.get("img") != "laika%20linija/" + matches[0]:
            yield f"A{slot} kartītei un gada lapai jāizmanto viens pamatattēls {prefix}…"


if __name__ == "__main__":
    pages = sorted(ROOT.glob("[0-9][0-9][0-9][0-9].html"))
    errors = 0
    for path in pages:
        for error in check(path):
            print(f"{path.name} — {error}")
            errors += 1
    print(f"Pārbaudītas {len(pages)} gada lapas. Kļūdu skaits {errors}.")
    raise SystemExit(1 if errors or not pages else 0)
