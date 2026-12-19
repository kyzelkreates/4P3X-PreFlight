# 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
"""Optional browser smoke check. Run only on a trusted local static build you own."""
import argparse, functools, json, os, threading
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

class Quiet(SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass

    def list_directory(self, path):
        self.send_error(403)

    def end_headers(self):
        self.send_header('Content-Security-Policy', "default-src 'self' data: blob: 'unsafe-inline'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'none'")
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

def check(root, selector):
    if not (root / 'index.html').is_file() or any((f.is_symlink() for f in root.rglob('*'))):
        raise ValueError('Use a dedicated static folder containing index.html and no symlinks')
    with ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=str(root))) as server, sync_playwright() as pw:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        origin = 'http://127.0.0.1:' + str(server.server_port)
        b = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
        result = {'browser': b.version, 'scope': 'Chromium offline reload of root and selected element only', 'offline': 'FAILED'}
        try:
            c = b.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce', accept_downloads=False)
            c.route('**/*', lambda r: r.continue_() if r.request.url.startswith(origin + '/') else r.abort())
            p = c.new_page()
            p.set_default_timeout(8000)
            errors = []
            p.on('pageerror', lambda e: errors.append('script'))
            p.on('requestfailed', lambda r: errors.append('request') if r.resource_type in ('stylesheet', 'script', 'image', 'font', 'document') else None)
            p.on('response', lambda r: errors.append('http') if r.status >= 400 else None)
            p.goto(origin + '/', wait_until='load')
            p.locator(selector).first.wait_for(state='visible')
            result['layout'] = p.evaluate("""()=>{
              const all=[...document.querySelectorAll('body *')].filter(e=>e.checkVisibility({visibilityProperty:true})&&e.getClientRects().length);
              const rgb=s=>s.match(/[0-9.]+/g)?.map(Number)||[];
              const lum=c=>c.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
              let low=0,checked=0;
              for(const e of all){
                if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
                let a=e,bg;
                while(a){const s=getComputedStyle(a);if(s.backgroundImage!=='none')break;
                  const b=rgb(s.backgroundColor);if(b.length===3||b[3]===1){bg=b;break}if(b[3]>0)break;a=a.parentElement}
                const fg=rgb(getComputedStyle(e).color);
                if(bg&&fg.length===3){checked++;const x=lum(bg),y=lum(fg);if((Math.max(x,y)+.05)/(Math.min(x,y)+.05)<4.5)low++}
              }
              const controls=all.filter(e=>e.matches('button,a[href],input,select,textarea'));
              return {horizontalOverflow:document.documentElement.scrollWidth>innerWidth,contrastSamples:checked,below4_5:low,
               smallTargets:controls.filter(e=>e.offsetWidth<24||e.offsetHeight<24).length,
               unnamedControls:controls.filter(e=>!e.textContent?.trim()&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).length,
               motionUnderReducedPreference:document.getAnimations().length};
            }""")
            p.keyboard.press('Tab')
            result['firstTabFocus'] = p.evaluate('document.activeElement!==document.body')
            # Wait for activation without evaluating a string under the page CSP.
            p.evaluate("""() => Promise.race([
                navigator.serviceWorker.ready.then(() => true),
                new Promise((_, reject) => setTimeout(() => reject(Error('Worker timeout')), 8000))
            ])""")
            p.reload(wait_until='load')
            if not p.evaluate('!!navigator.serviceWorker.controller'):
                raise RuntimeError('Reload is outside service worker control')
            c.set_offline(True)
            response = p.reload(wait_until='load')
            p.locator(selector).first.wait_for(state='visible')
            p.wait_for_timeout(500)
            if response and response.ok and response.from_service_worker and (not errors):
                result['offline'] = 'VERIFIED'
        except Exception:
            result['reason'] = 'Page, service worker or selected element could not be confirmed'
        finally:
            result['errors'] = len(errors)
            b.close()
            server.shutdown()
        return result
if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--trusted-folder', required=True, type=Path)
    ap.add_argument('--selector', required=True)
    args = ap.parse_args()
    result = check(args.trusted_folder.resolve(), args.selector)
    print(json.dumps(result, indent=2))
    raise SystemExit(0 if result['offline'] == 'VERIFIED' else 1)
