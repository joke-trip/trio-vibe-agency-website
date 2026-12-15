#!/usr/bin/env python3
"""Capture baseline/current page text, styles, metrics and screenshots with Playwright."""
import argparse, hashlib, json, os, re, time
from html.parser import HTMLParser
from urllib.request import Request,urlopen
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[2]
PAGES=["/","/en","/ar","/en/about","/ar/about","/en/contact","/ar/contact","/en/pricing","/ar/pricing","/en/work","/ar/work","/en/work/case/intext-contracting","/ar/work/case/intext-contracting","/en/services","/ar/services","/en/services/market-research","/ar/services/market-research","/en/insights","/ar/insights","/en/insights/seo-ai-search-people-first","/ar/insights/seo-ai-search-people-first"]
# Replace article placeholder after discovery from insights links if present.
class TextParser(HTMLParser):
    def __init__(self): super().__init__();self.text=[];self.skip=0
    def handle_starttag(self,tag,attrs):
        if tag in ("script","style","noscript","svg","head","title"): self.skip+=1
    def handle_endtag(self,tag):
        if tag in ("script","style","noscript","svg","head","title") and self.skip: self.skip-=1
    def handle_data(self,data):
        if not self.skip and data.strip(): self.text.append(data.strip())
def html_text(url):
    req=Request(url,headers={"Accept-Encoding":"identity"})
    with urlopen(req,timeout=30) as r: raw=r.read()
    p=TextParser();p.feed(raw.decode("utf-8","replace"));return re.sub(r"\s+"," "," ".join(p.text)).strip(),len(raw)
def slug(path): return re.sub(r'[^a-z0-9]+','-',path.lower()).strip('-') or 'root'
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('--base',default='http://127.0.0.1:5173'); ap.add_argument('--out',default='tools/baseline/baseline.json'); ap.add_argument('--screenshots',default='tools/baseline/screenshots'); ap.add_argument('--pages',nargs='*')
    args=ap.parse_args(); pages=args.pages or PAGES[:]
    out=Path(args.out); shots=Path(args.screenshots); shots.mkdir(parents=True,exist_ok=True)
    data={'base':args.base,'pages':pages,'route_files':sorted(str(p.relative_to(ROOT/'src/routes')) for p in (ROOT/'src/routes').rglob('*') if p.is_file()),'page_data':{},'internal_targets':[]}
    targets=set()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True, executable_path=os.environ.get('PLAYWRIGHT_CHROMIUM_PATH') or None)
        for width,height in [(390,844),(1440,900)]:
            context=browser.new_context(viewport={'width':width,'height':height}, is_mobile=width==390, has_touch=width==390)
            page=context.new_page(); errors=[]; requests=[]
            page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('response',lambda r: requests.append({'url':r.url,'status':r.status}))
            for path in pages:
                errors.clear(); requests.clear(); start=time.perf_counter()
                response=page.goto(args.base.rstrip('/')+path,wait_until='domcontentloaded',timeout=60000)
                page.wait_for_timeout(700)
                metrics=page.evaluate("""() => { const nav=performance.getEntriesByType('navigation')[0]||{}; const paints=performance.getEntriesByType('paint'); const lcp=performance.getEntriesByType('largest-contentful-paint').at(-1); const shifts=performance.getEntriesByType('layout-shift').filter(e=>!e.hadRecentInput).reduce((s,e)=>s+e.value,0); const els=[...document.querySelectorAll('h1,h2,h3,p,a,button')].slice(0,80); return {ttfb:nav.responseStart||null,lcp:lcp?lcp.startTime:null,cls:shifts,overflow:document.documentElement.scrollWidth>innerWidth+1,scrollWidth:document.documentElement.scrollWidth,innerWidth,fonts:[...document.fonts].map(f=>f.family+' '+f.weight+' '+f.status),styles:els.map(e=>{const c=getComputedStyle(e);return {tag:e.tagName,text:(e.innerText||'').slice(0,80),fontFamily:c.fontFamily,fontSize:c.fontSize,fontWeight:c.fontWeight,lineHeight:c.lineHeight,letterSpacing:c.letterSpacing,color:c.color}})} }""")
                text=re.sub(r'\s+',' ',page.locator('body').inner_text()).strip()
                links=page.eval_on_selector_all('a[href],img[src],link[href],script[src]','els=>els.map(e=>e.href||e.src).filter(Boolean)')
                for link in links:
                    if link.startswith(args.base): targets.add('/'+link[len(args.base):].lstrip('/').split('?')[0].split('#')[0])
                entry=data['page_data'].setdefault(path,{})
                if width==390:
                    server_text,server_bytes=html_text(args.base.rstrip('/')+path); entry.update({'status':response.status if response else None,'text':server_text,'browser_text':text,'text_sha256':hashlib.sha256(server_text.encode()).hexdigest(),'html_bytes':server_bytes})
                entry.setdefault('styles',{})[str(width)]=metrics
                entry.setdefault('metrics',{})[str(width)]={'wall_ms':round((time.perf_counter()-start)*1000),'requests':len(requests),'failed':[r for r in requests if r['status']>=400],'console_errors':list(errors)}
                page.screenshot(path=str(shots/f"{slug(path)}-{width}.png"),full_page=False)
            context.close()
        browser.close()
    data['internal_targets']=sorted(targets); out.parent.mkdir(parents=True,exist_ok=True); out.write_text(json.dumps(data,ensure_ascii=False,indent=2))
    print(f"captured {len(pages)} pages -> {out}")
if __name__=='__main__': main()
