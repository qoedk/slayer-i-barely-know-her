"""Pack the production game into a self-contained Python 3 archive.

Build with python3 tools/offline.py path/to/Slayer.pyz after bun run build.
Run using python3 path/to/Slayer.pyz. Only the files in the archive are served.
"""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

HOST = "127.0.0.1"
PORT = 49287
TYPES = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".svg": "image/svg+xml",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".txt": "text/plain; charset=utf-8",
    ".png": "image/png",
    ".mp3": "audio/mpeg",
    ".mp4": "video/mp4",
}


def package(output):
    root = Path(__file__).resolve().parents[1] / "dist"
    if not (root / "index.html").is_file() or output.suffix != ".pyz" or root in output.resolve().parents:
        sys.exit("Run bun run build first. Choose a new .pyz filename outside dist.")
    entries = []
    for path in sorted(root.rglob("*")):
        if path.is_dir():
            continue
        if path.is_symlink() or path.suffix not in TYPES or root not in path.resolve().parents:
            sys.exit("Unexpected build entry: " + str(path.relative_to(root)))
        entries.append(path)
    # Exclusive creation also keeps a previous good package safe.
    with ZipFile(output, "x") as archive:
        archive.write(__file__, "__main__.py")
        for path in entries:
            codec = ZIP_DEFLATED if path.suffix in (".html", ".js", ".css", ".svg") else ZIP_STORED
            archive.write(path, "game/" + path.relative_to(root).as_posix(), codec)
    print("Packed", len(entries), "game files.")


def byte_range(header, size):
    if not header:
        return 0, size
    match = re.fullmatch(r"bytes=([0-9]{0,15})-([0-9]{0,15})", header)
    if not match or not any(match.groups()):
        raise ValueError
    start, end = match.groups()
    if not start:
        return max(0, size - int(end)), size
    return int(start), min(size, int(end) + 1) if end else size


class Game(BaseHTTPRequestHandler):
    def log_message(self, *_):
        pass

    def do_GET(self):
        self.serve(True)

    def do_HEAD(self):
        self.serve(False)

    def serve(self, body):
        if self.headers.get("Host") != f"{HOST}:{PORT}":
            return self.send_error(403)
        try:
            url = urlsplit(self.path)
            name = unquote(url.path[1:]) or "index.html"
            if url.scheme or url.netloc or not url.path.startswith("/") or Path(name).suffix not in TYPES:
                return self.send_error(404)
            entry = game.getinfo("game/" + name)
        except (ValueError, KeyError):
            return self.send_error(404)
        size = entry.file_size
        header = self.headers.get("Range")
        try:
            start, end = byte_range(header, size)
            if start >= end:
                raise ValueError
        except ValueError:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        self.send_response(206 if header else 200)
        self.send_header("Content-Type", TYPES[Path(name).suffix])
        self.send_header("Content-Length", str(end - start))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Cross-Origin-Resource-Policy", "same-origin")
        self.send_header("Cache-Control", "no-store")
        if header:
            self.send_header("Content-Range", f"bytes {start}-{end-1}/{size}")
        self.end_headers()
        if body:
            try:
                with game.open(entry) as stream:
                    stream.seek(start)
                    while start < end:
                        chunk = stream.read(min(65536, end - start))
                        if not chunk:
                            break
                        self.wfile.write(chunk)
                        start += len(chunk)
            except (ConnectionResetError, BrokenPipeError):
                pass  # The player skipped the film or left the match.


if __name__ == "__main__":
    if not sys.argv[0].endswith(".pyz"):
        if len(sys.argv) != 2:
            sys.exit("Usage: python3 tools/offline.py /path/to/Slayer.pyz")
        package(Path(sys.argv[1]))
    else:
        with ZipFile(sys.argv[0]) as game, ThreadingHTTPServer((HOST, PORT), Game) as server:
            print(f"Play Slayer… I Barely Know Her! at http://{HOST}:{PORT}/  ·  Press Ctrl+C here to stop.", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
