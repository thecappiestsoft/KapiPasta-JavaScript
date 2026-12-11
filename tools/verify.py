#!/usr/bin/env python3
"""Weryfikacja treści KapiPasta (strony WWW) w Chrome bez okna (Playwright).
Użycie: verify.py jobs.json results.json – uruchamia każdą stronę z jobs.json w ramce (tools/verify.html) i zapisuje wyniki sond."""
import asyncio, json, sys, os, threading, http.server, socketserver, functools
from playwright.async_api import async_playwright

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    h = functools.partial(Quiet, directory=ROOT)
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), h); srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv.server_address[1]

async def main(jobs_path, out_path):
    jobs = json.load(open(jobs_path))
    port = serve()
    exe = os.environ.get('CHROME') or ('/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox']) if exe else await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1300, 'height': 900})
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto(f'http://127.0.0.1:{port}/tools/verify.html')
        await pg.wait_for_function('window.READY', timeout=30000)
        res = []
        CH = 40
        for i in range(0, len(jobs), CH):
            part = await pg.evaluate('jobs => VERIFY(jobs)', jobs[i:i + CH])
            res.extend(part)
            sys.stdout.write(f'\r  przeglądarka {len(res)}/{len(jobs)}'); sys.stdout.flush()
        print()
        if errs: print('page errors:', errs[:5])
        await b.close()
    json.dump(res, open(out_path, 'w'))

asyncio.run(main(sys.argv[1], sys.argv[2]))
