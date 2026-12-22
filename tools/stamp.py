"""Put a version on every css, js and icon link in index.html, so a browser never mixes old and new files. Run before each push."""
import hashlib, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
files = sorted(p for d in ("css", "js", "cheatsheets") for p in (root / d).rglob("*") if p.is_file() and not p.name.startswith("."))
files.append(root / "favicon.svg")
version = hashlib.sha1(b"".join(p.read_bytes() for p in files)).hexdigest()[:8]
page = root / "index.html"
text = page.read_text()
new, count = re.subn(r'((?:href|src)="(?:css/|js/|favicon)[^"?]+)(?:\?v=\w+)?"', rf'\1?v={version}"', text)
page.write_text(new)
print(version, count, "links")
