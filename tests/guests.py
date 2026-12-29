from browser import URL
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--disable-gpu'])
 p=b.new_page()
 p.set_default_timeout(30000)
 errors=[]
 p.on('pageerror',lambda err:errors.append(str(err)))
 p.goto(URL)
 js=p.evaluate
 p.fill('#party','5')
 p.click('#next')
 p.select_option('#country','GB')
 p.click('#createTrip')
 assert js("style.party===5&&num('guests')===5")
 p.select_option('#sharing','2')
 assert js("roomText()==='3 rooms for 5 guests.'&&Math.abs(nightRate('Manchester')-33)<.001")
 p.fill('#guests','4')
 p.press('#guests','Tab')
 assert js("num('party')===4&&style.party===4&&roomText().startsWith('2 rooms')&&groupCost()===total(items)*4")
 print('PASS guest count in setup and settings, odd room count, group and per-person rates')
 js("""()=>{log.push({who:3,what:'Shared meal',cents:3000});$('guests').value=2;update()}""")
 assert js("style.party===4&&num('guests')===4&&log.length===1")
 js("""()=>{log=[];$('guests').value=21;update()}""")
 assert '20' in p.inner_text('#output')
 js("""()=>{$('guests').value=3;update()}""")
 assert js("num('guests')===3&&style.party===3")
 p.once('dialog',lambda d:d.accept('Three guests'))
 p.click('button:has-text("Save trip")')
 p.reload()
 p.click('#library button:first-child')
 assert js("num('party')===3&&num('guests')===3&&style.party===3&&num('sharing')===2")
 print('PASS payer protection, guest limit and saved group size')
 assert js("""()=>{
 const pref=policyFor('balanced','balanced')
 const s=stayStep({run:0,short:true,prior:'Manchester'},{change:true,days:1,from:'Liverpool',to:'Manchester'},pref)
 return s.units===36&&policyFor('count','comfort').min===3&&policyFor('count','budget').min===0
 }""")
 print('PASS reversal, short stay and repeated one-night penalties')
 assert not errors,errors
 p.reload()
 p.click('#sample')
 signature="""()=>Object.values(plans).map(x=>[x.map(g=>[g.id,bed(g)]),changes(x),transfers(x),rounded(baseline(x))])"""
 before=js(signature)
 assert before[0][1]==7 and before[1][1]==2
 assert js("automatic.size>0&&total(build(plans.count))>num('limit')/fx&&committedCost(plans.count)<=num('limit')/fx")
 js("update()")
 assert js(signature)==before
 for party in (3,1,20,2):
  p.fill('#guests',str(party))
  p.press('#guests','Tab')
  assert js('style.party')==party and js(signature)==before
  assert '7 hotel changes' in p.inner_text('.cards')
  assert js("total(items)*fx<=num('limit')+.001")
 js("selectGoal('count');update()")
 assert js(signature)==before and js("changes(current)===7&&total(items)*fx<=num('limit')+.001")
 assert js("""()=>{const g=current[0],key=g.day+city(g.c),name=places[city(g.c)][2]
 visits.set(key,new Set([name]));automatic.delete(JSON.stringify([key,name]))
 const row=build(current).find(r=>r.kind==='sightseeing'&&r.start===g.day&&r.label===name)
 overrides.set(row.key,{cost:4,source:'Manual entry'})
 return Math.abs(committedCost(current)-baseline(current)-4)<.0001}""")
 assert not errors,errors
 print('PASS separate rooms 1/3/1/20/2 guests, repeated updates, four stable routes, budget and manual admission')
 b.close()
