"""Run python3 scripts/sync-header.py [--check] after editing the homepage header."""
from pathlib import Path
import re
import sys

root = Path(__file__).resolve().parents[1]
pattern = re.compile(r'<header id="ac-head">.*?</header>', re.S)
header = pattern.search((root / "index.html").read_text()).group()
for path in root.rglob("*.html"):
    source = path.read_text()
    if not pattern.search(source):
        print("Review unrecognized header:", path)
        continue
    updated = pattern.sub(lambda _: header, source, count=1)
    if updated != source:
        if "--check" in sys.argv:
            sys.exit(f"Header differs: {path}")
        path.write_text(updated)
