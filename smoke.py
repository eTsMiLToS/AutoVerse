"""Run against the local server with Playwright and Chromium."""
import os, tempfile
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),args=["--enable-unsafe-swiftshader","--no-sandbox"])
    page=browser.new_page(viewport={"width":800,"height":468},device_scale_factor=.75)
    errors=[]
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
    page.goto("http://localhost:"+os.getenv("PORT","8765"))
    page.set_default_timeout(120000)
    def snap(name):
        page.wait_for_timeout(650)
        page.screenshot(path=os.path.join(tempfile.gettempdir(),name+".jpg"))
    def key(k):
        page.keyboard.press(k)
    def jump(label):
        key("m")
        page.get_by_role("button",name=label,exact=True).click()
    page.wait_for_selector("h1:text('Welcome')")
    snap("entry")
    page.keyboard.down("w")
    page.wait_for_selector("h1:text('Reception')")
    page.keyboard.up("w")
    snap("desk")
    key("e")
    page.get_by_role("button",name="Reception",exact=True).click()
    snap("host")
    jump("2 · Mustang GT500")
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
    jump("Staircase")
    snap("stairs")
    page.keyboard.down("w")
    page.wait_for_selector("h1:text('Motorsport')",timeout=240000)
    page.keyboard.up("w")
    snap("upper")
    page.keyboard.down("s")
    page.wait_for_selector("h1:text('Sports cars')",timeout=240000)
    page.keyboard.up("s")
    for name in ["Lounge","Balcony","Motorsport","Superbikes"]:
        jump(name)
        snap(name.lower())
    assert not errors,errors
    print("PASS")
    browser.close()
