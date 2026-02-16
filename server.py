#!/usr/bin/env python3
"""Startet einen Server und zeigt die App unter / sofort an (kein Directory Listing)."""
import http.server
import socketserver
import os

# Immer aus dem Ordner dieser Datei ausliefern (egal von wo du das Script startest)
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/" or self.path == "":
            self.path = "/index.html"
        return http.server.SimpleHTTPRequestHandler.do_GET(self)

PORT = 8888
with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"App erreichbar unter: http://localhost:{PORT}")
    print(f"Auf dem Handy: http://DEINE-IP:{PORT}")
    print("Beenden mit Ctrl+C")
    httpd.serve_forever()
