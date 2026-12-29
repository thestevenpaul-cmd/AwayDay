"""Run with the same Playwright setup as browser.py. Optional PDF checks require pdftotext."""
import os, subprocess,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
from tempfile import TemporaryDirectory
with sync_playwright() as w,TemporaryDirectory() as tmp:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--disable-gpu'])
 p=b.new_page(viewport={'width':375,'height':820})
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.goto(os.getenv('TEST_URL',(Path(__file__).resolve().parents[1]/'index.html').as_uri()))
 js=p.evaluate
 js("""()=>{ $('autoPick').checked=false;$('sample').click();$('ko').checked=false;
 currency='GBP';fx=1;style.party=1;style.speed=2;reset()
 $('limit').value=5000;$('flights').value=0;$('daily').value=0
 window.fake=(c,i,k='group')=>({id:i,c,day:plus('2028-06-12',i),k,f:'A1-A2'})
 window.pair=[fake('Manchester',0),fake('Liverpool',1)]
 window.plan=(list=pair)=>solve(list,'count')
 window.show=x=>{plans={count:x};goal='count';tab='Overview';render()}
 show(plan())
 }""")
 def test(expr):
  assert js(expr),expr
 test("current.length===2&&changes(current)===0&&items.filter(x=>x.kind==='hotel').length===1&&items.filter(x=>x.kind==='rail').length===2&&Math.abs(total(items)-249.88)<1e-6")
 test("stayNote(current).includes('1 fewer hotel change')&&transfers(current)===145")
 test("events().some(e=>e.label.startsWith('Return train'))&&events().some(e=>e.label.startsWith('Airport link'))")
 test("document.documentElement.scrollWidth<=375")
 p.click('#tabs button:has-text("More")')
 assert p.is_visible('#moreNav')
 p.click('#moreNav button:has-text("Hotels")')
 assert p.locator('input[id^=hotel]').count()==1
 js("mapDay=1;switchTab('Map')")
 test("lastGroup.length>=6&&$('body').innerText.includes('Return train')")
 print('PASS one hotel, two rail fares, transfer hours, More menu, map, calendar, mobile width')
 for kind,expr in [('pdf','downloadPDF()'),('ics','ics()'),('csv','exportTrip()')]:
  with p.expect_download(timeout=20000) as dl:js(expr)
  f=Path(tmp)/('test.'+kind);dl.value.save_as(f)
  if kind=='pdf':
   if not shutil.which('pdftotext'): continue
   content=subprocess.check_output(['pdftotext',str(f),'-']).decode()
  else:content=f.read_text()
  assert 'Return train' in content and 'Airport link' in content and 'Train' in content,kind
  print('PASS',kind,'outbound, return and airport')
 test("()=>{preferences.set(pair[1].day+'Cardiffkick',1020);return changes(plan([pair[0],fake('Cardiff',1)]))===1}")
 test("changes(plan([...pair,fake('Manchester',2)]))===0")
 test("()=>{$('commute').value=30;return changes(plan())===1}")
 test("()=>{$('commute').value=60;$('lockCity').value='Manchester';preferences.set(pair[1].day+'Liverpoolkick',1200);return plan().length===1}")
 test("()=>{preferences.set(pair[1].day+'Liverpoolkick',1140);return plan([pair[0],fake('Liverpool',1,'QF')]).length===1}")
 test("()=>{preferences.clear();$('lockCity').value='';$('limit').value=235;return changes(plan())===1&&total(build(plan()))<=235}")
 test("()=>{$('limit').value=234;return plan().length===1}")
 test("()=>{$('nightLiverpool').value=150;$('limit').value=250;return plan().length===2&&changes(plan())===0&&baseline(plan())<=250}")
 test("()=>{$('commute').value=0;return plan().length===1}")
 test("()=>{$('commute').value=60;$('limit').value=5000;$('nightLiverpool').value=55;style.party=4;$('sharing').value=2;return Math.abs(total(build(plan()))*4-779.52)<.001}")
 test("()=>{style.party=1;$('stayMode').value='budget';return changes(plan())===1}")
 test("()=>{$('stayMode').value='comfort';return changes(plan())===0}")
 test("()=>{$('rest').value=10;preferences.set(pair[0].day+'Manchesterkick',1260);return plan().length===1}")
 test("()=>{preferences.clear();$('rest').value=8;$('lockCity').value='Manchester';const x=plan([pair[1],fake('Manchester',3)]);return allDays(x)[1].town==='Manchester'&&allDays(x).every(d=>!d.problems.length)}")
 print('PASS distant cities, alternating bases, lock, cutoff, knockout, hard budget, extra match, group fares and rooms, preferences, rest and free day')
 assert not errors,errors
 b.close()
