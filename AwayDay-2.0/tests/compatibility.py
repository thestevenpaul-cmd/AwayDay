"""Migrate an old-format save without the v2 inputs, then check links and a new save."""
from browser import URL
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--disable-gpu'])
 p=b.new_page(viewport=dict(width=1366,height=900))
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(URL)
 p.screenshot(path='docs/welcome.jpg',quality=82)
 js=p.evaluate
 js("$('sample').click()")
 p.screenshot(path='docs/summary.jpg',quality=85)
 with p.expect_download(timeout=25000) as dl:p.click('#download')
 dl.value.save_as('docs/sample-itinerary.pdf')
 js("""()=>{const saved=snapshot()
 saved.name='Old format'
 for(const k of Object.keys(saved.controls))if(['commute','stayMode','stayIntro','sharing','lockCity','rest'].includes(k)||k.startsWith('night')&&k!=='nights')delete saved.controls[k]
 localStorage.setItem('awayday.v4',JSON.stringify({t123:saved}))}""")
 p.reload()
 p.click('#library button:first-child')
 assert js("saveName==='Old format'&&num('sharing')===1&&num('rest')===8&&current.length>0&&total(items)*fx<=num('limit')+.001")
 print('PASS previous saved schema loads with defaults')
 p.click('#tabs button:has-text("More")')
 p.click('#moreNav button:has-text("Share itinerary")')
 assert 'AwayDay' in p.input_value('#planText')
 p.keyboard.press('Escape')
 p.click('#moreNav button:has-text("Saved trips")')
 assert 'Old format' in p.inner_text('#quoteBody')
 p.keyboard.press('Escape')
 js("""()=>{ $('stayMode').value='comfort';$('sharing').value=2;$('nightLiverpool').value=100;$('commute').value=90;update() }""")
 p.once('dialog',lambda d:d.accept('New schema'))
 p.click('button:has-text("Save trip")')
 p.reload()
 p.click('#library button:has-text("New schema")')
 assert js("val('stayMode')==='comfort'&&num('sharing')===2&&num('nightLiverpool')===100&&num('commute')===90")
 assert not errors,errors
 print('PASS share preview, saved trips and new controls persist')
 b.close()
