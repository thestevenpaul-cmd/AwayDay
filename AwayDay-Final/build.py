"""Create a complete single-file release using Python 3.10+ and local assets."""
from pathlib import Path
import base64, re
root=Path(__file__).resolve().parent
def read(p):
    return (root/p).read_text(encoding='utf-8')
def bundle():
    doc=read('src/page.html')
    styles=['vendor/leaflet.css','src/base.css','src/design.css']
    scripts=['vendor/leaflet.js','vendor/pdf.js','src/data.js','src/setup.js','src/optimizer.js','src/schedule.js','src/views.js','src/trips.js','src/dashboard.js','src/report.js','src/start.js']
    doc=doc.replace('<!-- STYLES -->','<style>\n'+'\n'.join(map(read,styles))+'\n</style>')
    chunks=[]
    for name in scripts:
        code=re.sub(r'(?m)^//# sourceMappingURL=.*','',read(name))
        if name=='src/report.js':
            code=code.replace('FONT_PAYLOAD',base64.b64encode((root/'assets/report.ttf').read_bytes()).decode())
        chunks.append('<script>\n'+code.replace('</script','<\\/script')+'\n</script>')
    doc=doc.replace('<!-- LOGIC -->','\n'.join(chunks))
    doc=doc.replace('<!-- NOTICES -->','<!--\n'+'\n'.join(read('vendor/'+x+'-license.txt').replace('--','—') for x in ['font','leaflet','pdf'])+'\n-->')
    return doc
if __name__=='__main__':
    (root/'index.html').write_text(bundle(),encoding='utf-8')
