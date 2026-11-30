#!/usr/bin/env python3
"""Scan product documents for the mechanical problems a review should catch.

Usage: python3 scan_docs.py [--plan] FILE [FILE ...]

Reads .md, .txt, .html and .docx files and reports:
  - IDs (FR-01, NFR-12, US-03, OQ-07, A4, LIC-05...) found in each file, and IDs that appear
    in some files but not others (likely drift between documents)
  - duplicate definitions of the same ID within one file (a table row starting with it twice)
  - requirement IDs never mentioned in a traceability table row
  - placeholders left in ([TBD], [NAME], TODO, lorem ipsum)
  - house-style breaks: em-dashes, "isn't X, it's Y" contrast constructions
  - with --plan: wording that reveals the product is already built (build status, versions,
    test results, measured timings), for documents framed as a plan

It only finds candidates. Read each hit in context before changing anything.
"""
import re
import sys
import zipfile
from collections import defaultdict
from html import unescape
from pathlib import Path

ID_RE = re.compile(r"\b((?:FR|NFR|US|OQ|[A-Z]{2,5}(?:-[A-Z]{2,5})?)-\d{1,3}(?:-[a-z])?|A\d{1,2})\b")
IGNORE_PREFIXES = ("WCAG-", "ISO-", "UTF-", "SHA-", "UK-", "GDPR-")
REQ_PREFIXES = ("FR-", "NFR-")

# Bracketed capitals ([NAME], [ORGANISATION NAME]) or common markers, but not Markdown links "[text](url)".
PLACEHOLDER_RE = re.compile(r"\[(?:TBD|TODO|[A-Z][A-Z0-9 /,.&-]{2,})\](?!\()|\bTODO\b|(?i:lorem ipsum)")
EM_DASH_RE = re.compile("—")
CONTRAST_RE = re.compile(r"\b(?:isn't|is not|aren't|wasn't)\b[^.;!?]{1,80}[,;.]\s*(?:it's|it is|they're|they are)\b", re.I)
BUILT_RE = re.compile(
    r"\b(?:as built|already built|been built|was built|were built|built and tested|built new|is built|are built|"
    r"tested in|passing (?:automated )?tests|test report|measured|we built|has been implemented|"
    r"v?\d+\.\d+\.\d+)\b|\bStatus\b[^\n]{0,40}\bBuilt\b",
    re.I,
)


def read_text(path: Path) -> str:
    if path.suffix.lower() == ".docx":
        with zipfile.ZipFile(path) as z:
            xml = z.read("word/document.xml").decode("utf8", "replace")
        xml = re.sub(r"</w:p>", "\n", xml)
        xml = re.sub(r"<w:tab/>", "\t", xml)
        return unescape(re.sub(r"<[^>]+>", "", xml))
    text = path.read_text("utf8", "replace")
    if path.suffix.lower() in (".html", ".htm"):
        text = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", " ", text)
        text = re.sub(r"(?i)<(br|/p|/li|/tr|/h\d|/div)[^>]*>", "\n", text)
        text = unescape(re.sub(r"<[^>]+>", " ", text))
    return text


def ids_in(text: str) -> set:
    return {m for m in ID_RE.findall(text) if not m.startswith(IGNORE_PREFIXES)}


def defined_ids(text: str) -> list:
    """IDs that start a table row or line: the place an ID is defined."""
    found = []
    for line in text.splitlines():
        m = re.match(r"\s*\|?\s*\**(" + ID_RE.pattern[2:-2] + r")\**\s*(\||\t|:)", line)
        if m:
            found.append(m.group(1))
    return found


def report(title, items):
    if items:
        print(f"\n## {title}")
        for item in items:
            print(f"- {item}")


def main(argv):
    plan = "--plan" in argv
    files = [Path(a) for a in argv if a != "--plan"]
    if not files:
        print(__doc__)
        return 2
    texts = {f: read_text(f) for f in files}
    all_ids = defaultdict(set)

    for f, text in texts.items():
        lines = text.splitlines()
        print(f"\n# {f.name}")
        ids = ids_in(text)
        for i in ids:
            all_ids[i].add(f.name)
        print(f"IDs found: {len(ids)}")

        dups = sorted({i for i in defined_ids(text) if defined_ids(text).count(i) > 1})
        report("Defined more than once", dups)

        trace_lines = [l for l in lines if re.search(r"\bUS-\d+\b", l) and re.search(r"\b(?:FR|NFR)-\d+", l)]
        if trace_lines:
            traced = set().union(*(ids_in(l) for l in trace_lines))
            # Expand ranges like "LIC-01 to LIC-06".
            for l in trace_lines:
                for a, b in re.findall(r"\b([A-Z]+-\d+) to ([A-Z]+-\d+)\b", l):
                    pa, na = a.rsplit("-", 1)
                    pb, nb = b.rsplit("-", 1)
                    if pa == pb:
                        traced |= {f"{pa}-{n:0{len(na)}d}" for n in range(int(na), int(nb) + 1)}
            reqs = {i for i in defined_ids(text) if i.startswith("FR-")}
            report("Functional requirements missing from the traceability table", sorted(reqs - traced))

        hits = lambda rx: [f"line {n + 1}: {l.strip()[:140]}" for n, l in enumerate(lines) if rx.search(l)]
        report("Placeholders", hits(PLACEHOLDER_RE))
        report("Em-dashes", hits(EM_DASH_RE))
        report("'isn't X, it's Y' constructions", hits(CONTRAST_RE))
        if plan:
            report("Build or test wording (plan framing)", hits(BUILT_RE))

    if len(files) > 1:
        print("\n# Across documents")
        # Compare an ID family (FR, US, OQ, A...) only between documents that both use it:
        # a spec that never mentions FR IDs is fine, a spec missing one open question is not.
        family = lambda i: "A" if re.match(r"A\d+$", i) else i.split("-")[0]
        families = defaultdict(set)
        for name, text in ((f.name, t) for f, t in texts.items()):
            for i in ids_in(text):
                families[family(i)].add(name)
        drift = []
        for i, names in sorted(all_ids.items()):
            users = families[family(i)]
            missing = sorted(users - names)
            if len(users) > 1 and missing:
                drift.append(f"{i}: missing from {', '.join(missing)}")
        report("IDs used in one document but missing from another that uses the same family", drift)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
