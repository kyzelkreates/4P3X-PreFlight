# 4P3X PreFlight™ · 4PEX AI™ · Kyzel Kreates™ · MIT
import os, io, json, zipfile, threading, functools, tempfile, hashlib
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect

class Quiet(SimpleHTTPRequestHandler):

    def log_message(self, *args):
        pass
with tempfile.TemporaryDirectory() as root, sync_playwright() as pw:
    zipfile.ZipFile('../4P3X-PreFlight-v5.0.0-PWA.zip').extractall(root)
    http = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=root))
    threading.Thread(target=http.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width, web in [(360, False), (1280, True), (390, True)]:
        ctx = browser.new_context(viewport={'width': width, 'height': 844}, offline=not web)
        page = ctx.new_page()
        page.set_default_timeout(6500)
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto('http://127.0.0.1:%s/' % http.server_port if web else Path('../4P3X-PreFlight-v5.0.0-Offline.html').resolve().as_uri())
        if web:
            page.evaluate('navigator.serviceWorker.ready.then(()=>true)')
            ctx.set_offline(True)
            page.reload()
        L = lambda x: page.locator('#' + x + '5')

        def save(x):
            with page.expect_download() as d:
                L(x).click()
            return d.value.path().read_bytes()
        L('example').focus()
        page.keyboard.press('Enter')
        expect(L('verdict')).to_have_text('REVIEW')
        expect(L('steps')).to_contain_text('viewport')
        assert not page.evaluate('document.documentElement.scrollWidth>innerWidth')
        L('repair').click()
        expect(L('zip')).to_be_visible()
        data = save('zip')
        assert b'viewport' in zipfile.ZipFile(io.BytesIO(data)).read('index.html')
        private = zipfile.ZipFile(io.BytesIO(save('evidence')))
        report = json.loads(private.read('private.json'))
        assert report['sha256'] == hashlib.sha256(data).hexdigest() and report['original'] != report['sha256']
        assert report['history'] and report['report']['verdict'] == 'REVIEW'
        assert b'index.html' not in save('public') and b'index.html' not in save('json')
        assert json.loads(save('sbom'))['bomFormat'] == 'CycloneDX'
        page.evaluate('()=>{window.print=()=>{window.printed=document.querySelector("#pdf5").textContent}}')
        L('print').click()
        assert 'REVIEW' in page.evaluate('window.printed')
        L('reset').click()
        L('candidate').set_input_files('docs/sample-fixed.zip')
        L('profile').select_option('offline')
        L('run').click()
        expect(L('verdict')).to_have_text('PASS')
        page.locator('#studio5 summary').first.click()
        policy = save('savePolicy')
        assert json.loads(policy)['profile'] == 'offline'
        L('config').set_input_files(dict(name='config.json', mimeType='application/json', buffer=b'{"required":["test.invalid"]}'))
        expect(L('status')).to_contain_text('loaded')
        L('run').click()
        expect(L('verdict')).to_have_text('REVIEW')
        assert b'test.invalid' not in save('json')
        L('candidate').set_input_files('docs/sample-private.zip')
        L('run').click()
        expect(L('sbom')).to_be_disabled()
        assert b'debug.log' not in save('public')
        page.click('#panic')
        expect(L('results')).to_be_hidden()
        assert not L('candidate').input_value()
        page.evaluate('document.querySelector("#example5").click();document.querySelector("#stop5").click()')
        expect(L('status')).to_have_text('Cancelled.')
        assert not errors, errors
        print('PASS offline release lab', width, 'PWA' if web else 'HTML', 'keyboard, preview, repair, recheck, evidence, policy, privacy, lock, cancellation')
        ctx.close()
    browser.close()
    http.shutdown()
