"""Browser regression checks. Run with Python 3.10+ and Playwright from the project root."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = os.getenv('TEST_URL', (ROOT / 'index.html').as_uri())


def run(browser, tmp):
    errors = []
    external = []
    p = browser.new_page(viewport=dict(width=1366, height=900))
    p.set_default_timeout(30000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: errors.append(m.text) if m.type == 'error' else None)
    p.on("request", lambda r: external.append(r.url) if r.url.startswith("http") and r.url != URL else None)
    p.goto(URL)
    js = p.evaluate

    def download(selector, name):
        with p.expect_download(timeout=15000) as info:
            p.click(selector)
        target = Path(tmp) / name
        info.value.save_as(target)
        return target.read_bytes()

    def check_width(label):
        assert js("document.documentElement.scrollWidth<=innerWidth+1"), label

    owner = 'Steven Paul Kavalippadan'
    for w in [375,1366]:
        p.set_viewport_size(dict(width=w,height=900))
        assert owner in p.inner_text('.byline')
        p.click('.authorButton')
        assert p.inner_text('#authorName')==owner
        assert set(p.locator('.authorLinks a').evaluate_all('a=>a.map(x=>x.href)'))=={'https://github.com/thestevenpaul-cmd','https://www.linkedin.com/in/thestevenpaul/'}
        check_width('About')
        p.keyboard.press('Escape')
        assert not p.is_visible('#creator')
    print('PASS author, profile links and about dialog')
    p.click('#next')
    p.click('#createTrip')
    assert p.is_visible('#feedback')
    p.select_option('#country','IN')
    p.fill('#airport','X')
    p.click('#createTrip')
    assert 'letter' in p.inner_text('#feedback')
    p.fill('#airport','IXE')
    p.click('#createTrip')
    assert p.is_visible('#tabs')
    assert js("profile.airport==='IXE' && currency==='INR'")
    p.click('#change')
    p.fill('#party','3')
    p.click('#sample')
    assert js("style.party===3 && !profile.team && total(items)*fx<=num('limit')+.01")
    assert js("allDays(current).every(d=>d.problems.length===0)")
    print("PASS country, input errors, neutral sample, initial budget and arrival windows")
    for width in [375, 768, 1366]:
        p.set_viewport_size({'width':width, 'height':850})
        for tab in ['Overview','Itinerary','Explore','Route','Map','Hotels','Food','Prices','Group','Calendar','Companion','Ballot','Method']:
            js("t=>switchTab(t)",tab)
            assert p.inner_text('#body').strip(), tab
            check_width((tab,width,js("document.documentElement.scrollWidth")))
            if tab=='Map':
                assert p.locator('.pin').count()>=4
        print("PASS 13 tabs and horizontal page fit at",width)
    js("switchTab('Group')")
    p.fill('#what','Taxi')
    p.fill('#spent','90')
    p.click('#pay button')
    assert p.inner_text('#body').count('pays Traveller 1')==2
    js("switchTab('Prices'); edit(0)")
    p.fill('#newPrice','300')
    p.click('#manual button')
    assert js("Math.abs(items[0].cost*fx-300)<.01")
    js("switchTab('Ballot');simulate()")
    assert js("Object.keys(draw).length===current.length")
    js("switchTab('Companion');quick('cost')")
    assert js("chat.length===2")
    print("PASS expense split, price override, ballot and local helper")
    pdf=download('#download','itinerary.pdf')
    assert pdf.startswith(b'%PDF') and b'%%EOF' in pdf and len(pdf)>30000
    csv=download('button:has-text("Export CSV")','plan.csv')
    assert owner.encode() in csv
    assert b'Projected total' in csv and b'Taxi' in csv
    js("switchTab('Calendar')")
    cal=download('button:has-text(".ics")','events.ics')
    assert owner.encode() in cal
    assert cal.count(b'BEGIN:VEVENT')==js("events().length")>0
    assert js("asUTC('2028-07-01',600).includes('09:00') && asUTC('2028-12-01',600).includes('10:00')")
    print("PASS PDF, CSV, ICS and UK summer/winter offsets")
    p.once("dialog",lambda d:d.accept("Trip one"))
    p.click('button:has-text("Save trip")')
    before=js("[total(items),visits.size,log.length,current.length]")
    p.reload()
    p.click('#library button:first-child')
    assert before==js("[total(items),visits.size,log.length,current.length]")
    js("switchTab('Route')")
    previous=js('current[0].id')
    p.click('#body article button')
    assert js("id=>current.every(g=>g.id!==id)",previous)
    js('skips.pop();update()')
    assert js("current[0].id")==previous
    print("PASS save, reload, restore, skip and undo")
    js("""() => { $('budget').value=12000;reset();$('days').value=31;$('limit').value=100000;update() }""")
    assert js("""Object.values(plans).every(p=>new Set(p.map(x=>x.day)).size===p.length &&
      baseline(p)*fx<=num('limit')+.01 && allDays(p).every(d=>!d.problems.some(t=>t.startsWith('Start at least'))))""")
    print("PASS 31-day searches for all four objectives")
    # Exhaustive fixture and base assignments, including stay penalties.
    assert js("""() => {
      $('days').value=5;$('ko').checked=false;$('limit').value=5500
      const list=games.slice(0,9)
      let best=-Infinity
      function score(path){
        const stays=build(path).filter(r=>r.kind==='hotel')
        let units=14*(stays.length-1)
        const lengths=stays.map(r=>diff(r.start,r.end))
        if(path.length>1)stays.forEach((r,i)=>{
          if(lengths[i]===1)units+=8+(lengths[i-1]===1?6:0)
          if(i>=2&&r.a===stays[i-2].a)units+=8
        })
        return path.length*100-2*transfers(path)/60-units
      }
      function visit(path,i){
        if(i===list.length){
          if(!path.length)return
          const x=path.map((g,k)=>({...g,n:k+1<path.length?diff(g.day,path[k+1].day):1}))
          if(baseline(x)*fx<=num('limit')+.00001)best=Math.max(best,score(x))
          return
        }
        visit(path,i+1)
        if(path.length&&(list[i].day===path.at(-1).day||diff(path[0].day,list[i].day)>=5))return
        for(const g of optionsFor(list[i]))if(arrivalTest(g,path.at(-1)))visit([...path,g],i+1)
      }
      visit([],0)
      return Math.abs(score(solve(list,'balanced'))-best)<.01
    }""")
    print("PASS nine-fixture exhaustive comparison including eligible bases")
    assert js("""() => {
      preferences.clear();visits.clear()
      for(const g of games){
        const town=city(g.c), key=g.day+town
        visits.set(key,new Set(places[town].slice(2)))
        for(const time of [840,1020,1200]){
          preferences.set(key+'kick',time)
          const d=schedule(g,0,null)
          if(d.rows.some((r,i)=>r.a>=r.b || i&&d.rows[i-1].b>r.a))return false
          if(d.used.some(x=>x.closed || !d.rows.some(r=>r.label===x.name && r.a>=x.open && r.b<=x.close && r.a<=x.last)))return false
          if(d.used.length+d.problems.length!==3)return false
        }
      }
      return games.length===51
    }""")
    print('PASS 51 fixtures × 3 kickoff inputs, final locked, no overlaps or visits outside modelled windows')
    p.reload()
    p.uncheck('#autoPick')
    p.click('#next')
    p.select_option('#country','GB')
    p.select_option('#mode','city')
    p.click('#createTrip')
    p.fill('#arrival','2028-06-11')
    p.click('#add')
    js("switchTab('Explore')")
    p.locator('.sight .full').nth(2).click()
    assert js("visitNames('2028-06-12London').includes('Paul')")
    js("switchTab('Hotels')")
    p.fill('#hotelLondon','<b>London base</b>')
    p.fill('#latLondon','51.52')
    p.click('button:has-text("Use as daily base")')
    js("switchTab('Itinerary')")
    assert '<b>London base</b>' in p.inner_text('#body')
    assert js("allDays(current)[1].rows.some(x=>x.to&&x.to[0]===51.52)")
    print('PASS closed-day relocation, HTML escaping and hotel return')
    p.reload()
    p.click('#next')
    p.select_option('#country','US')
    p.select_option('#mode','event')
    p.click('#createTrip')
    p.fill('#arrival','2028-06-11')
    p.fill('#eventName','=1+1')
    p.fill('#when','2028-06-11T23:45')
    p.click('#add')
    assert js("""() => {const d=allDays(current);return d[0].rows.some(r=>r.b>1440)&&d[1].rows[0].a+1440>=d[0].rows.slice(-1)[0].b}""")
    assert b"'=1+1" in download('button:has-text("Export CSV")','event.csv')
    assert not errors,errors[:3]
    assert not external,external[:3]
    print('PASS late event, CSV formula guard, zero page errors and zero external requests')
    p.close()


if __name__=='__main__':
    with TemporaryDirectory() as tmp,sync_playwright() as w:
        browser=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--disable-gpu'])
        run(browser,tmp)
        browser.close()
