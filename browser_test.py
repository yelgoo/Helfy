"""Browser checks: python browser_test.py [path-to-chromium]"""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright


def remove_has_focus(page, lang, item):
    name = item+" entfernen" if lang=="de" else "Remove "+item
    button = page.get_by_role("button", name=name, exact=True)
    return button.evaluate("e => e === document.activeElement")


root = Path(__file__).resolve().parent
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=sys.argv[1] if len(sys.argv)>1 else None)
    for size, lang in [(360, "de"), (360, "en"), (1300, "de"), (1300, "en")]:
        p = browser.new_page(viewport={"width": size, "height": 800})
        errors = []
        p.set_default_timeout(3000)
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
        p.goto((root/("de" if lang=="de" else "")/"plan.html").as_uri())
        p.click("#sample")
        p.click("#sample")
        assert p.locator("li").count()==3
        assert "Yoga" in p.locator("li").nth(1).inner_text()
        checks = p.locator("li input")
        checks.first.focus()
        p.keyboard.press("Tab")
        p.keyboard.press("Tab")
        assert checks.nth(1).evaluate("e => e === document.activeElement")
        for checked in (True, False):
            p.keyboard.press("Space")
            assert checks.nth(1).is_checked() == checked
            assert checks.nth(1).evaluate("e => e === document.activeElement")
            assert p.locator("[role=status]").inner_text().startswith(f"{int(checked)} / 3")
        p.keyboard.press("Tab")
        assert p.locator("li button").nth(1).evaluate("e => e === document.activeElement")
        p.locator("li input").first.check()
        p.locator("li button").first.click()
        assert p.locator("li").count()==2
        p.click("#undo")
        assert p.locator("li input").first.is_checked()
        p.fill("#tasks","2027-02-29 12:00 Bad")
        p.click("#add")
        assert p.input_value("#tasks") and p.locator("li").count()==3
        p.fill("#tasks","Morgen 14:50 A,B; <img> "+"ü"*70)
        p.click("#add")
        assert not p.locator("img").count()
        with p.expect_download() as download:
            p.click("#calendar")
        data=download.value.path().read_bytes()
        assert max(map(len,data.split(b"\r\n")))<=75
        assert data.count(b"BEGIN:VEVENT")==2 and b"Yoga" in data and b"A\\,B\\;" in data
        with p.expect_download() as file:
            p.click("#textExport")
        lines=file.value.path().read_text(encoding="utf-8").splitlines()
        assert len(lines)==4 and sum(x.startswith("[x]") for x in lines)==1
        assert any("rice" in x or "Reis" in x for x in lines)
        p.reload()
        assert p.is_disabled("#textExport")
        assert p.locator("li").count()==0
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        assert not errors, errors
        p.goto((root/("de" if lang=="de" else "")/"list.html").as_uri())
        p.fill("#items", "Milk, Bread, milk")
        p.click("#add")
        assert p.locator("li").count()==2
        p.locator("li input").first.check()
        assert p.inner_text("#status").startswith("1 ")
        remove = "Bread entfernen" if lang == "de" else "Remove Bread"
        p.get_by_role("button", name=remove, exact=True).click()
        assert p.locator("li").count()==1 and p.locator("li input").is_checked()
        assert p.inner_text("#status").startswith("1 von 1" if lang=="de" else "1 of 1")
        p.fill("#items", "Bread, BREAD")
        p.click("#add")
        assert p.locator("li").count()==2
        assert p.locator("li input").first.is_checked()
        assert not p.locator("li input").last.is_checked()
        assert p.locator('a[href$="/issues/1"]').count()==1
        # Removing with the keyboard should leave focus on a useful control.
        p.reload()
        p.fill("#items", "Milk, Bread, Rice, milk")
        p.click("#add")
        assert p.locator("li").count()==3
        p.locator("li input").first.check()
        p.locator("li input").nth(1).focus()
        p.keyboard.press("Tab")
        assert remove_has_focus(p, lang, "Bread")
        p.keyboard.press("Enter")
        assert p.locator("li").count()==2
        assert p.locator("li input").first.is_checked()
        assert not p.locator("li input").last.is_checked()
        assert p.inner_text("#status").startswith("1 von 2" if lang=="de" else "1 of 2")
        assert remove_has_focus(p, lang, "Rice")

        p.keyboard.press("Space")
        assert p.locator("li").count()==1 and p.locator("li input").first.is_checked()
        assert p.inner_text("#status").startswith("1 von 1" if lang=="de" else "1 of 1")
        assert remove_has_focus(p, lang, "Milk")

        p.keyboard.press("Enter")
        assert p.locator("li").count()==0
        assert p.inner_text("#status").startswith("0 von 0" if lang=="de" else "0 of 0")
        assert p.locator("#items").evaluate("e => e === document.activeElement")
        p.fill("#items", "milk, Bread, Rice, Milk")
        p.click("#add")
        assert p.locator("li").count()==3
        assert p.locator("li input:checked").count()==0
        assert p.evaluate("document.documentElement.scrollWidth <= innerWidth+1")
        assert not errors, errors
        print(lang, size, "PASS")
        p.close()
    browser.close()
