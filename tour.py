"""Exercise the controls for every car in one browser session."""
import os, tempfile
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM"),
                                 args=["--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 640, "height": 360})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto("http://localhost:"+os.getenv("PORT","8765"))
    page.wait_for_selector("h1:text('Welcome')")
    names = page.evaluate("""() => {
      const byId = id => document.getElementById(id)
      const key = code => {
        for(const type of ['keydown','keyup'])
          window.dispatchEvent(new KeyboardEvent(type,{code}))
      }
      const check = (ok,name) => {if(!ok) throw Error(name)}
      const cars = Array.from(byId('stops').children).filter(b=>b.textContent.includes(' · '))
      check(cars.length===10,'ten stops')
      return cars.map(button=>{
        key('KeyM')
        button.click()
        const name = document.querySelector('h1').textContent
        check(button.textContent.endsWith(name),name)
        key('KeyE')
        check(!byId('actions').hidden,name)
        key('KeyF')
        check(byId('door').textContent.startsWith('Close'),name)
        key('KeyC')
        check(byId('mode').textContent==='DRIVER',name)
        key('KeyQ')
        check(byId('mode').textContent==='PASSENGER',name)
        key('KeyF')
        check(byId('door').textContent.startsWith('Open'),name)
        key('Escape')
        check(byId('actions').hidden,name)
        return name
      })
    }""")
    page.evaluate("""()=>{document.querySelector("#guide").click();Array.from(document.querySelectorAll("#stops button")).find(b=>b.textContent==="Lounge").click()}""")
    assert page.inner_text("h1")=="Lounge"
    assert not page.is_visible("#help")
    page.screenshot(path=os.path.join(tempfile.gettempdir(),"lounge.jpg"))
    page.goto(page.locator("#credits").evaluate("a=>a.href"))
    assert page.locator("article").count()==11
    assert not errors, errors
    print("PASS", names)
    browser.close()
