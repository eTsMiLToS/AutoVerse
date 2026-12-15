"""Render each imported exhibit, test the controls and save review images."""
from playwright.sync_api import sync_playwright
import tempfile, os
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),args=['--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':960,'height':540})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: print(m.type,m.text[:200]) if m.type in ('warning','error') else None)
    # Read-only access to the actual scene for assertions, injected only by this test.
    def instrument(route):
        response=route.fetch()
        route.fulfill(response=response,body=response.text()+"""
        window.exhibit=()=>({
          name:selected?.name,xyz:camera.position.toArray(),yaw:camera.rotation.y,
          hinges:selected?.hinges.map(({door})=>Math.max(Math.abs(door.rotation.y),Math.abs(door.rotation.z))),
          colors:selected && [selected.body,selected.cabin,selected.rims].map(list=>list[0].color.getHexString()),
          wing:selected?.wing?.visible
        })
        """)
    page.route('**/main.js',instrument)
    page.goto('http://localhost:'+os.getenv('PORT','8765'))
    page.set_default_timeout(50000)
    def snap(name):
        page.wait_for_timeout(650)
        page.screenshot(path=os.path.join(tempfile.gettempdir(),name+'.jpg'))
    for i in range(4):
        page.evaluate('(i)=>{document.querySelector("#guide").click();document.querySelector("#stops").children[2+i].click()}',i)
        page.wait_for_function("!document.querySelector('#status').textContent.includes('LOADING')")
        status=page.inner_text('#status')
        print(i,status)
        if 'GLB' not in status:
            errors.append(str(i))
            continue
        key=page.keyboard.press
        key('e')
        snap('car'+str(i))
        key('f')
        page.evaluate("""()=>{
          for(const id of ['alloy','leather']){
            const el=document.getElementById(id)
            el.value='#de6733'
            el.dispatchEvent(new Event('input'))
          }
          document.querySelector('[aria-label="Gold"]').click()
          if(!document.querySelector('#wing').hidden)document.querySelector('#wing').click()
        }""")
        page.wait_for_function("document.querySelector('#door').textContent.startsWith('Close')")
        page.wait_for_function("exhibit().hinges.every(angle=>angle>0.94)")
        info=page.evaluate("exhibit()")
        assert info['colors']==['ffbb22','de6733','de6733'],info
        if i<2: assert info['wing']==False,info
        snap('open'+str(i))
        key('c')
        snap('cockpit'+str(i))
        before=page.evaluate("exhibit().xyz")
        page.keyboard.down('w')
        page.wait_for_function("before=>exhibit().xyz.some((v,i)=>Math.abs(v-before[i])>.015)",arg=before)
        page.keyboard.up('w')
        page.mouse.move(400,200)
        page.mouse.down()
        yaw=page.evaluate("exhibit().yaw")
        page.mouse.move(440,200)
        page.mouse.up()
        page.wait_for_function("y=>exhibit().yaw!==y",arg=yaw)
        for seat in (['PASSENGER','REAR LEFT','REAR RIGHT','DRIVER'] if i==0 else ['PASSENGER','DRIVER']):
            key('q')
            assert page.inner_text('#mode')==seat
            if seat=='REAR LEFT':snap('rear'+str(i))
        key('f')
        page.wait_for_function("exhibit().hinges.every(angle=>angle<.05)")
        key('Escape')
    assert not errors,errors
    print('PASS')
    browser.close()
