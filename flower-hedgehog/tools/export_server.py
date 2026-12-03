"""导出服务：接收浏览器逐帧渲染的 JPEG，直接管道送进 ffmpeg 编码，最后混入配乐。

用法：python tools/export_server.py <输出 mp4 路径>
监听 127.0.0.1:9138，只接受本机请求。
  POST /start   开始一次导出（启动 ffmpeg）
  POST /frame   追加一帧（请求体为 JPEG 字节，必须按顺序发送）
  POST /audio   上传配乐 WAV
  POST /finish  结束编码并把视频与配乐合成最终 MP4
  GET  /status  查看进度
"""
import json
import os
import subprocess
import sys
import tempfile
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

OUT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "out.mp4")
FPS = 30
TMP = tempfile.mkdtemp(prefix="hedgehog_export_")
VIDEO = os.path.join(TMP, "video.mp4")
AUDIO = os.path.join(TMP, "audio.wav")
state = {"proc": None, "frames": 0, "done": False, "error": None}


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        body = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def _body(self):
        n = int(self.headers.get("Content-Length", 0))
        return self.rfile.read(n)

    def do_GET(self):
        if self.path == "/status":
            return self._send(200, {"frames": state["frames"], "done": state["done"], "error": state["error"], "out": OUT})
        self._send(404, {"error": "not found"})

    def do_POST(self):
        try:
            if self.path == "/start":
                self._body()
                state.update(frames=0, done=False, error=None)
                state["proc"] = subprocess.Popen(
                    ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS),
                     "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "slow", "-crf", "17",
                     "-pix_fmt", "yuv420p", "-r", str(FPS), VIDEO],
                    stdin=subprocess.PIPE)
                return self._send(200, {"ok": True, "tmp": TMP})
            if self.path == "/frame":
                data = self._body()
                state["proc"].stdin.write(data)
                state["frames"] += 1
                return self._send(200, {"frames": state["frames"]})
            if self.path == "/audio":
                with open(AUDIO, "wb") as f:
                    f.write(self._body())
                return self._send(200, {"ok": True})
            if self.path == "/finish":
                self._body()
                p = state["proc"]
                p.stdin.close()
                p.wait()
                if p.returncode != 0:
                    raise RuntimeError("视频编码失败")
                cmd = ["ffmpeg", "-y", "-loglevel", "error", "-i", VIDEO]
                if os.path.exists(AUDIO):
                    cmd += ["-i", AUDIO, "-af", "volume=5.5dB,alimiter=limit=0.89", "-c:a", "aac", "-b:a", "192k", "-shortest"]
                cmd += ["-c:v", "copy", "-movflags", "+faststart", OUT]
                subprocess.run(cmd, check=True)
                state["done"] = True
                return self._send(200, {"ok": True, "out": OUT, "frames": state["frames"]})
            self._send(404, {"error": "not found"})
        except Exception as e:  # 把错误回传给浏览器端
            state["error"] = str(e)
            self._send(500, {"error": str(e)})

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print(f"导出服务已启动：http://127.0.0.1:9138  输出 -> {OUT}", flush=True)
    ThreadingHTTPServer(("127.0.0.1", 9138), Handler).serve_forever()
