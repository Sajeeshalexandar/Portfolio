import argparse
import json
from pathlib import Path

from crawler import crawl_public_source


def main():
    parser = argparse.ArgumentParser(description="Zee AI public knowledge ingestion utility")
    parser.add_argument("urls", nargs="+", help="Public HTTP(S) source URLs")
    parser.add_argument("--platform", default="website", choices=["website", "github", "linkedin", "instagram", "youtube", "blog"])
    parser.add_argument("--max-pages", type=int, default=12)
    parser.add_argument("--output", default="../src/data/approvedKnowledge.json")
    args = parser.parse_args()

    pages = []
    failures = []
    for url in args.urls:
        result = crawl_public_source(url, platform=args.platform, max_pages=args.max_pages)
        pages.extend(result["pages"])
        failures.extend(result["failures"])

    export = {
        "approvedKnowledge": [],
        "pendingKnowledge": pages,
        "failedExtractions": failures,
        "exportInstruction": "Review pendingKnowledge, set metadata.approvalStatus to approved, move reviewed items into approvedKnowledge, then rebuild the React app.",
    }
    output = Path(args.output)
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(export, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Wrote {len(pages)} pending page(s) and {len(failures)} failure(s) to {output}")


if __name__ == "__main__":
    main()
