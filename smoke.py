"""Run against the local server with Playwright and Chromium."""
import os, tempfile
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(viewport={"width":1120,"height":650})
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto("http://localhost:8765")
    page.set_default_timeout(45000)
    def snap(name):
        page.wait_for_timeout(650)
        page.screenshot(path=os.path.join(tempfile.gettempdir(),name+".jpg"))
    def key(k):
        page.keyboard.press(k)
    page.wait_for_selector("#inspect:visible")
    snap("start")
    key("e")
    page.click('[aria-label="Blue"]')
    page.click("#finish")
    assert page.inner_text("#finish")=="Matte"
    key("f")
    snap("doors")
    key("c")
    snap("seat")
    key("q")
    snap("passenger")
    assert page.inner_text("#mode")=="PASSENGER"
    key("f")
    key("Escape")
    assert page.is_visible("#inspect")
    page.keyboard.down("s")
    page.wait_for_function("document.querySelector('#inspect').hidden")
    page.keyboard.up("s")
    assert not errors,errors
    print("PASS")
    browser.close()
