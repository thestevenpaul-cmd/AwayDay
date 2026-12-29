"""Compare a fixed sample against an optional previous self-contained HTML file."""
import json,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROME_PATH'),args=['--disable-gpu'])
    for name in sys.argv[1:] or ['index.html']:
        p=b.new_page()
        p.goto(Path(name).resolve().as_uri())
        p.evaluate("$('sample').click()")
        if os.getenv("OBJECTIVE"): p.evaluate("k=>selectGoal(k)",os.environ["OBJECTIVE"])
        data=p.evaluate("""()=>{
        const stays=items.filter(x=>x.kind==='hotel')
        return {currency,fx,budget:num('limit'),nights:current.reduce((n,g)=>n+g.n,0),matches:current.length,
          transfers:transfers(current),changes:changes(current),single:stays.filter(r=>diff(r.start,r.end)===1).length,
          baselineGBP:rounded(baseline(current)),total:rounded(total(items)*fx),visits:allDays(current).reduce((n,d)=>n+d.used.length,0),
          errors:allDays(current).flatMap(d=>d.problems),hotels:stays.map(x=>x.label),fixtures:current.map(g=>g.day+' '+g.c)}
        }""")
        print(json.dumps(data,ensure_ascii=False,indent=2))
        assert not data['errors'] and data['total']<=data['budget']
        p.close()
    b.close()
