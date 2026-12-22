"""Put your site's real address into index.html, so LinkedIn can show the preview card.
Run once, before you push:  python3 tools/set_url.py https://YOURNAME.github.io/YOURREPO"""
import re, sys
from pathlib import Path

if len(sys.argv) != 2 or not re.fullmatch(r"https://[\w.-]+(/[\w.-]+)*/?", sys.argv[1]):
    sys.exit(__doc__)
url, page = sys.argv[1].rstrip("/") + "/", Path(__file__).resolve().parent.parent / "index.html"
text = page.read_text(encoding="utf8")
old = re.search(r'<link rel="canonical" href="([^"]+)">', text)[1]
page.write_text(text.replace(old, url), encoding="utf8")
print(f"Replaced {old} with {url} in {text.count(old)} places.")
