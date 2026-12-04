"""本地静态服务器：公众号排版器（仅用 Python 标准库）。"""
import os
import socket
import threading
import webbrowser
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()


def pick_port(start=8831, tries=10):
    for port in range(start, start + tries):
        with socket.socket() as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    raise RuntimeError(f"{start} - {start + tries - 1} 端口都被占用了")


def main():
    port = pick_port()
    handler = partial(Handler, directory=ROOT)
    server = ThreadingHTTPServer(("127.0.0.1", port), handler)
    url = f"http://127.0.0.1:{port}/"
    print(f"公众号排版器已启动：{url}", flush=True)
    print("浏览器没自动打开的话，手动复制上面的地址打开。", flush=True)
    print("按 Ctrl+C 停止服务", flush=True)
    threading.Timer(0.8, lambda: webbrowser.open_new_tab(url)).start()
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n已停止", flush=True)
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
