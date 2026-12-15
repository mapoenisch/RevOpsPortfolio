#!/usr/bin/env python3
"""Serve the existing CRM build locally, with an SPA fallback."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path('/Users/marcpoenisch/Projekte/LeadPilot Dashboard-CRM/dist').resolve()

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        route = unquote(urlparse(self.path).path)
        # Erst normalisieren, dann gegen das Wurzelverzeichnis prüfen, bevor der
        # Pfad benutzt wird. Dieses Muster (realpath + startswith) erkennt
        # CodeQL als sichere Pfadprüfung (py/path-injection).
        ziel = os.path.realpath(os.path.join(str(ROOT), route.lstrip('/')))
        if ziel == str(ROOT):
            ziel = os.path.join(ziel, 'index.html')
        if not ziel.startswith(str(ROOT) + os.sep):
            self.send_error(403)
            return
        # SPA-Fallback: unbekannte Routen ohne Dateiendung bekommen index.html.
        if not os.path.exists(ziel) and not os.path.splitext(ziel)[1]:
            self.path = '/index.html'
        return super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

if __name__ == '__main__':
    if not (ROOT / 'index.html').is_file():
        raise SystemExit('Vorhandener CRM-Build fehlt.')
    server = ThreadingHTTPServer(('127.0.0.1', 4175), partial(Handler, directory=str(ROOT)))
    print('CRM-Vorschau: http://127.0.0.1:4175/login', flush=True)
    server.serve_forever()
