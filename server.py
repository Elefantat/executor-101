#!/usr/bin/env python3
"""Simple HTTP server for Executor 101 Chat Dashboard"""

import http.server
import socketserver
import webbrowser
import os

PORT = 3000

os.chdir(os.path.dirname(os.path.abspath(__file__)))

Handler = http.server.SimpleHTTPRequestHandler
Handler.extensions_map.update({
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.html': 'text/html',
})

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print(f"\n✨ Executor 101 Chat Dashboard")
    print(f"━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print(f"🌐 Server running at: http://localhost:{PORT}")
    print(f"📁 Serving from: {os.getcwd()}")
    print(f"\nPress Ctrl+C to stop the server\n")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\n\n👋 Server stopped. Goodbye!")
