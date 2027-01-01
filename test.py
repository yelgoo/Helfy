"""Verify page links, examples and the local-only boundary with Python 3."""
from pathlib import Path
from urllib.parse import urlsplit
from html.parser import HTMLParser


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids, self.urls = set(), []

    def handle_starttag(self, tag, attrs):
        assert tag not in ("iframe", "form"), tag
        if tag == "script":
            assert dict(attrs).get("src") in ("./plan.js", "../plan.js", "./list.js", "../list.js")
        for key, value in attrs:
            if key == "id":
                assert value not in self.ids, value
                self.ids.add(value)
            if key in ("src", "href"):
                self.urls.append(value)


root = Path(__file__).parent.resolve()
pages = {}
for path in root.rglob("*.html"):
    parser = Page()
    parser.feed(path.read_text(encoding="utf-8"))
    pages[path] = parser
assert len(pages) >= 22
for path, page in pages.items():
    for url in page.urls:
        u = urlsplit(url)
        allowed = {"list.html": (1, 2), "plan.html": (1, 3)}
        if url in {f"https://github.com/yelgoo/Helfy/issues/{n}" for n in allowed.get(path.name, ())}:
            continue
        assert not u.netloc and not u.scheme, url
        dest = (path.parent / u.path).resolve() if u.path else path
        if dest.is_dir():
            dest /= "index.html"
        assert root in dest.parents and dest.is_file(), (path.name, url)
        if u.fragment:
            assert u.fragment in pages[dest].ids, (path.name, url)
print(len(pages), "pages checked, local links and permitted GitHub targets checked")
