"""Fetch my Google Scholar profile and write citation counts to data/scholar.json.

Run daily by .github/workflows/scholar.yml; script.js reads the JSON and shows
a "Cited by" pill on each publication whose title matches.
The file is only rewritten when a number actually changed, and is left
untouched if Scholar blocks the request, so the page keeps the last good data.
Scholar blocks GitHub's machines most days, so a blocked request is reported as
a warning (exit 0) instead of failing the workflow; it simply tries again tomorrow.
"""
import json
import pathlib
import sys
from datetime import datetime, timezone

from scholarly import scholarly

SCHOLAR_ID = "k7LuXFIAAAAJ"
OUT = pathlib.Path(__file__).resolve().parent.parent / "data" / "scholar.json"

# Give up quickly when blocked instead of retrying for ~13 minutes
scholarly.set_retries(1)
scholarly.set_timeout(20)


def skip(reason):
    """Keep the old file and end the run without a red X (shown as a warning in Actions)."""
    print(f"::warning::{reason}; keeping the existing data/scholar.json")
    sys.exit(0)


def fetch():
    author = scholarly.search_author_id(SCHOLAR_ID)
    author = scholarly.fill(author, sections=["basics", "indices", "publications"])
    pubs = [
        {
            "title": p["bib"].get("title", ""),
            "year": p["bib"].get("pub_year", ""),
            "citations": p.get("num_citations", 0),
            "id": p.get("author_pub_id", ""),
        }
        for p in author.get("publications", [])
    ]
    pubs.sort(key=lambda p: (-p["citations"], p["title"]))
    return {
        "scholar_id": SCHOLAR_ID,
        "citations": author.get("citedby", 0),
        "h_index": author.get("hindex", 0),
        "i10_index": author.get("i10index", 0),
        "publications": pubs,
    }


def main():
    try:
        data = fetch()
    except Exception as e:  # Scholar often rate-limits CI machines
        skip(f"Could not fetch Scholar profile: {e!r}")
    if not data["publications"]:
        skip("Scholar returned no publications")

    old = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
    old.pop("updated", None)
    if old == data:
        print("No change")
        return

    data["updated"] = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Updated: {data['citations']} citations, h-index {data['h_index']}")


if __name__ == "__main__":
    main()
