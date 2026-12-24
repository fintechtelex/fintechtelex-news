"""Fintech Telex daily run, 24 December 2026."""
import sys, os, re; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daily_a import ARTICLES_A
from daily_b import ARTICLES_B
SITE = {"LINK6248": "", "LINK6209": ""}
try:
    import json; SITE.update(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "internal_links.json"))))
except FileNotFoundError: pass
ARTICLES = ARTICLES_A + ARTICLES_B
for a in ARTICLES:
    for k, v in SITE.items(): a["html"] = a["html"].replace(k, v)
    a["html"] = re.sub(r"\[\[([^|\]]+)\|([^\]]+)\]\]", r'<a href="\1" target="_blank" rel="noopener">\2</a>', a["html"])
