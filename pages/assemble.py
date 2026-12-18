"""Assemble GitHub Pages assets after Maven compiles the shared Java solver."""
from pathlib import Path
from shutil import copy2

pages = Path(__file__).resolve().parent
site = pages / "target" / "site"
web = pages.parent / "web"
if not (site / "solver.js").is_file():
    raise SystemExit("Run mvn -f pages/pom.xml process-classes first.")
for asset in ("style.css", "app.js"):
    copy2(web / asset, site / asset)
copy2(pages / "browser-api.js", site)
html = (web / "index.html").read_text(encoding="utf-8")
html = html.replace('href="/style.css"', 'href="./style.css"').replace(
    '<script defer src="/app.js">', '<script defer src="./browser-api.js"></script><script defer src="./app.js">'
)
(site / "index.html").write_text(html, encoding="utf-8")
(site / ".nojekyll").touch()
