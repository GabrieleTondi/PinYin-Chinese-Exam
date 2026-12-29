#!/usr/bin/env python3
"""
Portable zero-Node HTTP server for Pinyin Studio (macOS / Linux).
Serves ../dist on http://localhost:5173 with audio Range support and
exposes GET/POST /api/state backed by ../progressi.json.
"""

import argparse
import json
import mimetypes
import os
import re
import socket
import sys
import urllib.parse
import urllib.request
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

MAX_POST_BYTES = 5 * 1024 * 1024
PORTABLE_META = '<meta name="pinyin-portable" content="1" />'

EXTRA_MIME = {
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".png": "image/png",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".ico": "image/x-icon",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".woff2": "font/woff2",
    ".txt": "text/plain; charset=utf-8",
}


def make_handler(dist_dir: Path, state_path: Path):
    dist_resolved = dist_dir.resolve()
    state_tmp = state_path.with_suffix(".json.tmp")

    class PortableHandler(BaseHTTPRequestHandler):
        def log_message(self, format, *args):  # noqa: A002
            pass

        def _send_bytes(self, status: int, data: bytes, content_type: str, cache: str = "no-cache"):
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Cache-Control", cache)
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            if data and self.command != "HEAD":
                self.wfile.write(data)

        def _send_json(self, status: int, text: str):
            self._send_bytes(status, text.encode("utf-8"), "application/json; charset=utf-8", cache="no-store")

        def do_GET(self):
            self._handle_read()

        def do_HEAD(self):
            self._handle_read()

        def do_POST(self):
            parsed_url = urllib.parse.urlparse(self.path)
            if parsed_url.path != "/api/state":
                self._send_json(404, '{"ok":false,"error":"Not found"}')
                return

            length_hdr = self.headers.get("Content-Length")
            try:
                length = int(length_hdr or "0")
            except ValueError:
                self._send_json(400, '{"ok":false,"error":"Invalid Content-Length"}')
                return

            if length <= 0 or length > MAX_POST_BYTES:
                code = 413 if length > MAX_POST_BYTES else 400
                self._send_json(code, '{"ok":false,"error":"Invalid payload size"}')
                return

            raw = self.rfile.read(length)
            try:
                text = raw.decode("utf-8")
                obj = json.loads(text)
            except Exception:
                self._send_json(400, '{"ok":false,"error":"Invalid JSON"}')
                return

            if not isinstance(obj, dict):
                self._send_json(400, '{"ok":false,"error":"JSON object required"}')
                return

            try:
                state_tmp.write_text(text, encoding="utf-8")
                os.replace(state_tmp, state_path)
                self._send_json(200, '{"ok":true}')
            except Exception as exc:
                self._send_json(500, json.dumps({"ok": False, "error": str(exc)}))

        def _handle_read(self):
            parsed_url = urllib.parse.urlparse(self.path)
            req_path = parsed_url.path

            if req_path == "/api/ping":
                self._send_json(200, '{"ok":true,"portable":true}')
                return

            if req_path == "/api/state":
                if state_path.exists():
                    try:
                        raw = state_path.read_text(encoding="utf-8")
                        json.loads(raw)
                        self._send_json(200, f'{{"exists":true,"data":{raw}}}')
                    except Exception:
                        self._send_json(200, '{"exists":false}')
                else:
                    self._send_json(200, '{"exists":false}')
                return

            rel = urllib.parse.unquote(req_path).lstrip("/") or "index.html"
            candidate = (dist_resolved / rel).resolve()
            try:
                candidate.relative_to(dist_resolved)
            except ValueError:
                self._send_bytes(403, b"Forbidden", "text/plain; charset=utf-8")
                return

            if not candidate.is_file():
                if not candidate.suffix:
                    candidate = dist_resolved / "index.html"
                else:
                    self._send_bytes(404, b"Not Found", "text/plain; charset=utf-8")
                    return

            ext = candidate.suffix.lower()
            ctype = EXTRA_MIME.get(ext) or mimetypes.guess_type(str(candidate))[0] or "application/octet-stream"

            if ext == ".html" and candidate.name.lower() == "index.html":
                html = candidate.read_text(encoding="utf-8")
                if 'name="pinyin-portable"' not in html:
                    html = html.replace("</head>", f"    {PORTABLE_META}\n  </head>", 1)
                self._send_bytes(200, html.encode("utf-8"), ctype, cache="no-store")
                return

            total = candidate.stat().st_size
            range_hdr = self.headers.get("Range")
            cache_ctrl = "public, max-age=3600" if ext in (".js", ".css") else "no-cache"

            if range_hdr and total > 0:
                m = re.match(r"^bytes=(\d*)-(\d*)$", range_hdr.strip())
                if m:
                    s_str, e_str = m.group(1), m.group(2)
                    if s_str == "" and e_str != "":
                        start = max(0, total - int(e_str))
                        end = total - 1
                    else:
                        start = int(s_str) if s_str else 0
                        end = int(e_str) if e_str else total - 1
                    if start > end or start >= total:
                        self.send_response(416)
                        self.send_header("Content-Range", f"bytes */{total}")
                        self.send_header("Content-Length", "0")
                        self.end_headers()
                        return
                    end = min(end, total - 1)
                    slice_len = end - start + 1
                    self.send_response(206)
                    self.send_header("Content-Type", ctype)
                    self.send_header("Accept-Ranges", "bytes")
                    self.send_header("Content-Range", f"bytes {start}-{end}/{total}")
                    self.send_header("Cache-Control", cache_ctrl)
                    self.send_header("Content-Length", str(slice_len))
                    self.end_headers()
                    if self.command != "HEAD":
                        with open(candidate, "rb") as f:
                            f.seek(start)
                            rem = slice_len
                            while rem > 0:
                                chunk = f.read(min(16384, rem))
                                if not chunk:
                                    break
                                self.wfile.write(chunk)
                                rem -= len(chunk)
                    return

            self.send_response(200)
            self.send_header("Content-Type", ctype)
            self.send_header("Accept-Ranges", "bytes")
            self.send_header("Cache-Control", cache_ctrl)
            self.send_header("Content-Length", str(total))
            self.end_headers()
            if self.command != "HEAD":
                with open(candidate, "rb") as f:
                    while True:
                        chunk = f.read(16384)
                        if not chunk:
                            break
                        self.wfile.write(chunk)

    return PortableHandler


def is_already_running(url: str) -> bool:
    try:
        with urllib.request.urlopen(f"{url}api/ping", timeout=0.8) as resp:
            return resp.status == 200
    except Exception:
        return False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=5173)
    parser.add_argument("--no-open", action="store_true")
    args = parser.parse_args()

    bin_dir = Path(__file__).resolve().parent
    root_dir = bin_dir.parent
    dist_dir = root_dir / "dist"
    state_path = root_dir / "progressi.json"
    url = f"http://localhost:{args.port}/"

    if not (dist_dir / "index.html").is_file():
        print(f"[ERRORE] Cartella dist mancante in: {dist_dir}", file=sys.stderr)
        sys.exit(1)

    handler = make_handler(dist_dir, state_path)
    try:
        server = ThreadingHTTPServer(("127.0.0.1", args.port), handler)
    except OSError:
        if is_already_running(url):
            print(f"[INFO] Pinyin Studio e gia in esecuzione su {url}")
            if not args.no_open:
                webbrowser.open(url)
            sys.exit(0)
        print(f"[ERRORE] Porta {args.port} occupata da un altro programma.", file=sys.stderr)
        sys.exit(1)

    print("")
    print("=== Pinyin Studio - Versione Portatile Offline ===")
    print(f"URL:       {url}")
    print(f"Progressi: {state_path}")
    print("Premi Ctrl+C oppure chiudi questa finestra per uscire.")
    print("")

    if not args.no_open:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
