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
import shutil
import socket
import sys
import threading
import time
import urllib.parse
import urllib.request
import webbrowser
import zipfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

MAX_POST_BYTES = 5 * 1024 * 1024
PORTABLE_META = '<meta name="pinyin-portable" content="1" />'

GITHUB_REPO = "GabrieleTondi/PinYin-Chinese-Exam"
GITHUB_LATEST_API = f"https://api.github.com/repos/{GITHUB_REPO}/releases/latest"
GITHUB_LATEST_REDIRECT_URL = f"https://github.com/{GITHUB_REPO}/releases/latest"
PORTABLE_ASSET_NAME = "PinyinStudio-Portable-Offline.zip"
ALLOWED_DOWNLOAD_PREFIX = f"https://github.com/{GITHUB_REPO}/releases/download/"
UPDATER_USER_AGENT = "PinyinStudio-Portable-Updater"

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


def read_local_version(dist_dir: Path):
    ver_path = dist_dir / "version.json"
    if not ver_path.is_file():
        return None
    try:
        obj = json.loads(ver_path.read_text(encoding="utf-8"))
        v = obj.get("version")
        return str(v).strip() if v else None
    except Exception:
        return None


def check_remote_asset_exists(url: str) -> bool:
    try:
        req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UPDATER_USER_AGENT})
        with urllib.request.urlopen(req, timeout=5) as resp:
            return resp.status == 200
    except Exception:
        return False


def fetch_latest_release():
    # Primary path: rate-limit-free redirect on github.com/.../releases/latest
    try:
        req = urllib.request.Request(
            GITHUB_LATEST_REDIRECT_URL,
            method="HEAD",
            headers={"User-Agent": UPDATER_USER_AGENT},
        )
        with urllib.request.urlopen(req, timeout=5) as resp:
            final_url = resp.geturl()
        tag_prefix = re.escape(f"https://github.com/{GITHUB_REPO}/releases/tag/")
        m = re.match(rf"^{tag_prefix}([^/?#]+)", final_url)
        if m:
            tag = urllib.parse.unquote(m.group(1)).strip()
            if tag:
                candidate_asset = f"{ALLOWED_DOWNLOAD_PREFIX}{tag}/{PORTABLE_ASSET_NAME}"
                asset_url = candidate_asset if check_remote_asset_exists(candidate_asset) else None
                return {
                    "tag": tag,
                    "htmlUrl": f"https://github.com/{GITHUB_REPO}/releases/tag/{tag}",
                    "name": f"Pinyin Studio Portable Offline ({tag})",
                    "publishedAt": "",
                    "assetUrl": asset_url,
                }
    except Exception:
        pass

    # Fallback path: GitHub REST API
    req = urllib.request.Request(
        GITHUB_LATEST_API,
        headers={
            "User-Agent": UPDATER_USER_AGENT,
            "Accept": "application/vnd.github+json",
        },
    )
    with urllib.request.urlopen(req, timeout=5) as resp:
        rel = json.loads(resp.read().decode("utf-8"))

    tag = str(rel.get("tag_name") or "").strip()
    raw_url = str(rel.get("html_url") or "")
    html_url = (
        raw_url
        if raw_url.startswith(f"https://github.com/{GITHUB_REPO}/")
        else GITHUB_LATEST_REDIRECT_URL
    )
    name = str(rel.get("name") or tag)
    published_at = str(rel.get("published_at") or "")
    asset_url = None
    for a in rel.get("assets") or []:
        if (
            a.get("name") == PORTABLE_ASSET_NAME
            and isinstance(a.get("browser_download_url"), str)
            and a["browser_download_url"].startswith(ALLOWED_DOWNLOAD_PREFIX)
        ):
            asset_url = a["browser_download_url"]
            break

    return {
        "tag": tag,
        "htmlUrl": html_url,
        "name": name,
        "publishedAt": published_at,
        "assetUrl": asset_url,
    }


def safe_extract_zip(zip_path: Path, dest_dir: Path):
    dest_resolved = dest_dir.resolve()
    with zipfile.ZipFile(zip_path, "r") as zf:
        for member in zf.infolist():
            target = (dest_resolved / member.filename).resolve()
            try:
                target.relative_to(dest_resolved)
            except ValueError as exc:
                raise ValueError(f"Unsafe path in ZIP: {member.filename}") from exc
            if member.is_dir():
                target.mkdir(parents=True, exist_ok=True)
            else:
                target.parent.mkdir(parents=True, exist_ok=True)
                with zf.open(member, "r") as src, open(target, "wb") as dst:
                    shutil.copyfileobj(src, dst)


def make_handler(dist_dir: Path, state_path: Path, port: int):
    root_dir = state_path.parent
    root_dir_resolved = str(root_dir.resolve())
    dist_resolved = dist_dir.resolve()
    state_tmp = state_path.with_suffix(".json.tmp")
    state_bak = root_dir / "progressi.json.bak"
    update_tmp = root_dir / "_update_tmp"
    dist_new = root_dir / "dist_new"
    dist_old = root_dir / "dist_old"

    def is_allowed_origin(origin_hdr) -> bool:
        if not origin_hdr:
            return True
        return origin_hdr in (f"http://localhost:{port}", f"http://127.0.0.1:{port}")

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
            if parsed_url.path == "/api/shutdown":
                if not is_allowed_origin(self.headers.get("Origin")):
                    self._send_json(403, '{"ok":false,"error":"Origin non consentita"}')
                    return
                self._send_json(200, '{"ok":true,"stopping":true}')
                threading.Thread(target=self.server.shutdown, daemon=True).start()
                return

            if parsed_url.path == "/api/update/apply":
                if not is_allowed_origin(self.headers.get("Origin")):
                    self._send_json(403, '{"ok":false,"error":"Origin non consentita"}')
                    return
                try:
                    info = fetch_latest_release()
                    asset_url = info["assetUrl"]
                    if not asset_url or not asset_url.startswith(ALLOWED_DOWNLOAD_PREFIX):
                        self._send_json(404, '{"ok":false,"error":"Asset portatile non trovato nella release"}')
                        return

                    if update_tmp.exists():
                        shutil.rmtree(update_tmp, ignore_errors=True)
                    update_tmp.mkdir(parents=True, exist_ok=True)
                    zip_path = update_tmp / "release.zip"
                    extract_dir = update_tmp / "extracted"

                    req = urllib.request.Request(asset_url, headers={"User-Agent": UPDATER_USER_AGENT})
                    with urllib.request.urlopen(req, timeout=120) as resp, open(zip_path, "wb") as out:
                        shutil.copyfileobj(resp, out)

                    safe_extract_zip(zip_path, extract_dir)

                    sub_root = extract_dir / "PinyinStudio-Portable"
                    payload_root = sub_root if (sub_root / "dist" / "index.html").is_file() else extract_dir
                    new_dist_src = payload_root / "dist"
                    if not (new_dist_src / "index.html").is_file():
                        shutil.rmtree(update_tmp, ignore_errors=True)
                        self._send_json(500, '{"ok":false,"error":"Pacchetto estratto non valido (dist/index.html mancante)"}')
                        return

                    # Safety backup of progressi.json (never overwrite progressi.json)
                    if state_path.is_file():
                        shutil.copy2(state_path, state_bak)

                    # Atomic swap of dist/
                    if dist_new.exists():
                        shutil.rmtree(dist_new, ignore_errors=True)
                    if dist_old.exists():
                        shutil.rmtree(dist_old, ignore_errors=True)
                    shutil.move(str(new_dist_src), str(dist_new))
                    if dist_dir.exists():
                        shutil.move(str(dist_dir), str(dist_old))
                    try:
                        shutil.move(str(dist_new), str(dist_dir))
                    except Exception as exc:
                        if dist_old.exists():
                            shutil.move(str(dist_old), str(dist_dir))
                        shutil.rmtree(dist_new, ignore_errors=True)
                        shutil.rmtree(update_tmp, ignore_errors=True)
                        self._send_json(500, json.dumps({"ok": False, "error": f"Errore sostituzione dist: {exc}"}))
                        return
                    if dist_old.exists():
                        shutil.rmtree(dist_old, ignore_errors=True)

                    # Best-effort update of launcher scripts & helper files
                    for rel_file in ("LEGGIMI.txt", "Avvia.bat", "Avvia.command", "bin/server-win.ps1", "bin/server-unix.py"):
                        src_file = payload_root / rel_file
                        dst_file = root_dir / rel_file
                        if src_file.is_file():
                            try:
                                dst_file.parent.mkdir(parents=True, exist_ok=True)
                                shutil.copy2(src_file, dst_file)
                                if rel_file in ("Avvia.command", "bin/server-unix.py"):
                                    os.chmod(dst_file, 0o755)
                            except Exception:
                                pass

                    shutil.rmtree(update_tmp, ignore_errors=True)
                    self._send_json(200, json.dumps({"ok": True, "version": info["tag"]}))
                except Exception as exc:
                    if update_tmp.exists():
                        shutil.rmtree(update_tmp, ignore_errors=True)
                    self._send_json(500, json.dumps({"ok": False, "error": str(exc)}))
                return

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
                cur_ver = read_local_version(dist_dir)
                self._send_json(
                    200,
                    json.dumps({
                        "ok": True,
                        "portable": True,
                        "canSelfUpdate": True,
                        "version": cur_ver,
                        "rootDir": root_dir_resolved,
                    }),
                )
                return

            if req_path == "/api/update/check":
                cur_ver = read_local_version(dist_dir)
                try:
                    info = fetch_latest_release()
                    self._send_json(
                        200,
                        json.dumps({
                            "ok": True,
                            "currentVersion": cur_ver,
                            "latestVersion": info["tag"],
                            "hasAsset": bool(info["assetUrl"]),
                            "releaseUrl": info["htmlUrl"],
                            "releaseName": info["name"],
                            "publishedAt": info["publishedAt"],
                        }),
                    )
                except Exception as exc:
                    self._send_json(
                        200,
                        json.dumps({
                            "ok": False,
                            "offline": True,
                            "currentVersion": cur_ver,
                            "error": str(exc),
                        }),
                    )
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
            cache_ctrl = "no-store" if candidate.name.lower() == "version.json" else ("public, max-age=3600" if ext in (".js", ".css") else "no-cache")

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


def _local_opener():
    return urllib.request.build_opener(urllib.request.ProxyHandler({}))


def get_existing_ping_info(url: str):
    try:
        with _local_opener().open(f"{url}api/ping", timeout=0.8) as resp:
            if resp.status == 200:
                return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None
    return None


def request_graceful_shutdown(url: str) -> bool:
    try:
        req = urllib.request.Request(f"{url}api/shutdown", data=b"", method="POST")
        with _local_opener().open(req, timeout=1.0) as resp:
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
    root_dir_resolved = str(root_dir.resolve())
    dist_dir = root_dir / "dist"
    state_path = root_dir / "progressi.json"
    port = args.port
    url = f"http://localhost:{port}/"

    if not (dist_dir / "index.html").is_file():
        print(f"[ERRORE] Cartella dist mancante in: {dist_dir}", file=sys.stderr)
        sys.exit(1)

    local_ver = read_local_version(dist_dir)
    handler = make_handler(dist_dir, state_path, port)
    server = None
    try:
        server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    except OSError:
        ping = get_existing_ping_info(url)
        same_root = bool(
            ping
            and ping.get("ok")
            and ping.get("rootDir")
            and str(ping.get("rootDir")).rstrip("/\\") == root_dir_resolved.rstrip("/\\")
        )
        same_ver = bool(ping and ping.get("version") and local_ver and str(ping.get("version")).strip() == local_ver)
        if same_root and same_ver:
            print(f"[INFO] Pinyin Studio ({local_ver}) e gia in esecuzione su {url}")
            if not args.no_open:
                webbrowser.open(url)
            sys.exit(0)

        if ping and ping.get("ok"):
            print(f"[INFO] Trovata un'altra istanza su {url}. Tentativo di chiusura ordinata...")
            request_graceful_shutdown(url)
            for _ in range(6):
                time.sleep(0.25)
                try:
                    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
                    break
                except OSError:
                    pass

        if server is None:
            orig_port = port
            for p in range(orig_port + 1, orig_port + 21):
                try:
                    cand_handler = make_handler(dist_dir, state_path, p)
                    server = ThreadingHTTPServer(("127.0.0.1", p), cand_handler)
                    port = p
                    url = f"http://localhost:{port}/"
                    print(f"[INFO] Porta {orig_port} occupata: avvio questa versione ({local_ver}) su {url}")
                    break
                except OSError:
                    continue

        if server is None:
            print(f"[ERRORE] Nessuna porta libera da {args.port} a {args.port + 20}.", file=sys.stderr)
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
