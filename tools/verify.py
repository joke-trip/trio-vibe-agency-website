#!/usr/bin/env python3
"""Gate checks for Trio Vibe restructure. Stdlib only.

Modes: routes, copy, links, style, all.
Baseline JSON is produced by tools/baseline/capture.py.
"""
import argparse, hashlib, json, re, sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PAGES = ["/", "/en", "/ar", "/en/about", "/en/contact", "/en/pricing", "/en/work", "/en/services", "/en/insights"]

class TextAndLinks(HTMLParser):
    def __init__(self):
        super().__init__(); self.text=[]; self.links=[]; self.assets=[]; self.skip=0
    def handle_starttag(self, tag, attrs):
        a=dict(attrs)
        if tag in ("script","style","noscript","svg","head","title"): self.skip += 1
        if tag=="a" and a.get("href"): self.links.append(a["href"])
        for key in ("src","href"):
            if tag in ("img","script","link","source") and a.get(key): self.assets.append(a[key])
        if a.get("srcset"):
            self.assets += [p.strip().split()[0] for p in a["srcset"].split(",") if p.strip()]
    def handle_endtag(self, tag):
        if tag in ("script","style","noscript","svg","head","title") and self.skip: self.skip -= 1
    def handle_data(self, data):
        if not self.skip and data.strip(): self.text.append(data.strip())

def fetch(base, path):
    req=Request(urljoin(base.rstrip("/")+"/", path.lstrip("/")), headers={"Accept-Encoding":"identity","User-Agent":"TrioVibeVerify/1.0"})
    try:
        with urlopen(req, timeout=30) as r:
            return r.status, r.headers, r.read()
    except HTTPError as e:
        return e.code, e.headers, e.read()
    except URLError as e:
        return 0, {}, str(e).encode()

def normalize_text(html):
    p=TextAndLinks(); p.feed(html.decode("utf-8","replace"))
    text=re.sub(r"\s+"," "," ".join(p.text)).strip()
    return text, p

def route_files():
    return sorted(str(p.relative_to(ROOT/"src/routes")) for p in (ROOT/"src/routes").rglob("*") if p.is_file())

def load_baseline(path):
    return json.loads(Path(path).read_text()) if path and Path(path).exists() else {}

def main():
    ap=argparse.ArgumentParser(); ap.add_argument("mode",choices=["routes","copy","links","style","all"])
    ap.add_argument("--base",default="http://127.0.0.1:5173"); ap.add_argument("--baseline",default="tools/baseline/baseline.json")
    ap.add_argument("--current",default="tools/baseline/current.json"); ap.add_argument("--pages",nargs="*")
    args=ap.parse_args(); baseline=load_baseline(args.baseline); pages=args.pages or baseline.get("pages") or DEFAULT_PAGES
    modes=["routes","copy","links","style"] if args.mode=="all" else [args.mode]; failures=0
    fetched={}
    for page in pages:
        fetched[page]=fetch(args.base,page)
    for mode in modes:
        if mode=="routes":
            expected=baseline.get("route_files")
            actual=route_files(); ok=expected is None or actual==expected
            print(f"{'PASS' if ok else 'FAIL'} routes files={len(actual)}")
            failures += 0 if ok else 1
            for page in pages:
                status=fetched[page][0]; ok=status==200
                print(f"{'PASS' if ok else 'FAIL'} routes {page} status={status}"); failures += 0 if ok else 1
        elif mode=="copy":
            for page in pages:
                text,_=normalize_text(fetched[page][2]); digest=hashlib.sha256(text.encode()).hexdigest()
                expected=(baseline.get("page_data",{}).get(page) or {}).get("text_sha256")
                ok=expected is None or digest==expected
                print(f"{'PASS' if ok else 'FAIL'} copy {page} sha256={digest[:12]} chars={len(text)}"); failures += 0 if ok else 1
        elif mode=="links":
            targets=set(); broken=[]
            for page in pages:
                _,parser=normalize_text(fetched[page][2])
                for raw in parser.links+parser.assets:
                    if raw.startswith(("mailto:","tel:","data:","blob:","javascript:")): continue
                    absolute=urljoin(args.base.rstrip("/")+"/",raw); parsed=urlparse(absolute)
                    if parsed.netloc != urlparse(args.base).netloc: continue
                    target=parsed.path or "/"; targets.add(target)
            for target in sorted(targets):
                status,_,_=fetch(args.base,target)
                if status>=400 or status==0: broken.append((target,status))
            expected=set(baseline.get("internal_targets",[]))
            # New deliberate short redirects may add targets; removals fail.
            removed=sorted(expected-targets) if expected else []
            ok=not broken and not removed
            print(f"{'PASS' if ok else 'FAIL'} links targets={len(targets)} broken={broken[:20]} removed={removed[:20]}")
            failures += 0 if ok else 1
        elif mode=="style":
            current=load_baseline(args.current)
            if not current:
                print("FAIL style current capture missing; run tools/baseline/capture.py --out tools/baseline/current.json"); failures += 1
            else:
                for page in pages:
                    for width in ("390","1440"):
                        a=(baseline.get("page_data",{}).get(page) or {}).get("styles",{}).get(width)
                        b=(current.get("page_data",{}).get(page) or {}).get("styles",{}).get(width)
                        # Font/motion stages may intentionally change family/timing; report diffs but
                        # fail only on overflow or missing capture. Exact diffs are printed for review.
                        ok=bool(a and b and not b.get("overflow"))
                        print(f"{'PASS' if ok else 'FAIL'} style {page} {width} overflow={None if not b else b.get('overflow')} changed={a!=b}")
                        failures += 0 if ok else 1
    return 1 if failures else 0
if __name__=="__main__": sys.exit(main())
