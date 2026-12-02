#!/usr/bin/env python3
"""Validate news/news.json before publishing (spec v1).

Checks:
- valid JSON, required top-level fields
- required item fields and enum values (section, trust, kind)
- id is 12 hex chars, stable, unique
- ordering newest first, pinned <= 3
- limits: max 150 items, max 200 KB, items not older than 48h
- optional HEAD check of new source links with --head
Exit code 0 = ok, 1 = failed (do NOT publish).
"""
import json, sys, re, datetime, urllib.request

PATH = sys.argv[1] if len(sys.argv) > 1 else "news/news.json"
DO_HEAD = "--head" in sys.argv
MAX_BYTES = 200 * 1024
MAX_ITEMS = 150
MAX_AGE_H = 48
SECTIONS = {"world", "science", "economy", "tech", "egypt", "health", "space"}
TRUST = {"confirmed", "single"}
KINDS = {"official", "media"}
ITEM_FIELDS = ["id", "title", "summary", "section", "trust", "trust_note",
               "sources", "time", "updated", "video", "lang", "pinned"]
SRC_FIELDS = ["name", "url", "kind", "published"]

errs = []
def err(m): errs.append(m)

raw = open(PATH, "rb").read()
if len(raw) > MAX_BYTES:
    err(f"size {len(raw)} > {MAX_BYTES}")
try:
    doc = json.loads(raw.decode("utf-8"))
except Exception as e:
    err(f"invalid JSON: {e}")
    doc = None

def parse_ts(s):
    try:
        return datetime.datetime.fromisoformat(str(s).replace("Z", "+00:00"))
    except Exception:
        return None

if doc:
    for f in ["version", "updated", "ttl_minutes", "items"]:
        if f not in doc: err(f"missing top field {f}")
    items = doc.get("items", [])
    if not isinstance(items, list): err("items not a list"); items = []
    if len(items) > MAX_ITEMS: err(f"{len(items)} items > {MAX_ITEMS}")
    now = datetime.datetime.now(datetime.timezone.utc)
    ids = set()
    pinned = 0
    times = []
    for i, it in enumerate(items):
        for f in ITEM_FIELDS:
            if f not in it: err(f"item[{i}] missing {f}")
        iid = str(it.get("id", ""))
        if not re.fullmatch(r"[0-9a-f]{12}", iid):
            err(f"item[{i}] id not 12 hex chars: {iid!r}")
        if iid in ids: err(f"duplicate id {iid}")
        ids.add(iid)
        if len(str(it.get("title", ""))) > 90: err(f"item[{i}] title > 90")
        if len(str(it.get("summary", ""))) > 280: err(f"item[{i}] summary > 280")
        if it.get("section") not in SECTIONS: err(f"item[{i}] bad section")
        if it.get("trust") not in TRUST: err(f"item[{i}] bad trust")
        if it.get("lang") != "ar": err(f"item[{i}] lang != ar")
        topics = it.get("topics")
        if topics is not None:
            if not isinstance(topics, list) or len(topics) > 3 or \
               any(not isinstance(t, str) or not t.strip() for t in topics):
                err(f"item[{i}] topics must be a list of <= 3 non-empty strings")
        srcs = it.get("sources", [])
        if not isinstance(srcs, list) or len(srcs) < 1:
            err(f"item[{i}] needs >= 1 source")
        for s in srcs if isinstance(srcs, list) else []:
            for f in SRC_FIELDS:
                if f not in s: err(f"item[{i}] source missing {f}")
            if s.get("kind") not in KINDS: err(f"item[{i}] bad source kind")
        if it.get("pinned"): pinned += 1
        t = parse_ts(it.get("time", ""))
        if t is None: err(f"item[{i}] bad time")
        else:
            times.append(t)
            if (now - t).total_seconds() > MAX_AGE_H * 3600:
                err(f"item[{i}] older than 48h")
        if it.get("video") is not None and not str(it.get("video")).startswith("http"):
            err(f"item[{i}] video not url/null")
    if pinned > 3: err(f"pinned {pinned} > 3")
    if times != sorted(times, reverse=True):
        err("items not ordered newest first")
    if DO_HEAD:
        urls = sorted({s["url"] for it in items for s in it.get("sources", []) if "url" in s})
        for u in urls:
            ok = False
            last = ""
            for method, ua in (("HEAD", "awlami-news-validator/1"),
                               ("GET", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36")):
                try:
                    req = urllib.request.Request(u, method=method,
                        headers={"User-Agent": ua})
                    urllib.request.urlopen(req, timeout=10)
                    ok = True
                    break
                except Exception as e:
                    last = f"{method} {e}"
            if not ok:
                err(f"link check failed {u}: {last}")

if errs:
    print("FAIL")
    for e in errs: print(" -", e)
    sys.exit(1)
print("OK")
