"""Render a 3D episode: three.js frames from headless Chrome (pipeline/3d) + the 2D UI layer (sbtt_ui).

    import render3d
    render3d.stills("episodes/<file>.js", ui_frame, [0.1, 3.0, ...], "out/stills.jpg")   # look at these first
    render3d.video("episodes/<file>.js", ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")

ui_frame(img_bgr, pts, T) -> BGRA frame: draws captions/titles/labels over the 3D image (see the example episode).
Speed on the 2-core sandbox: ~0.4 s per frame (about 5–6 min for a 28 s episode).
"""
import os, base64, threading, functools, http.server, subprocess, time
import numpy as np, cv2
from playwright.sync_api import sync_playwright

W, H, FPS = 1080, 1920, 30
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "3d")
PORT = 8765


def _serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


def frames(ep_js, times):
    """yields (T, BGR image, label anchors) for each time in `times`."""
    if not os.path.isdir(os.path.join(ROOT, "node_modules", "three")):
        subprocess.run(["npm", "install", "--no-audit", "--no-fund"], cwd=ROOT, check=True)
    srv = _serve()
    try:
        with sync_playwright() as p:
            exe = "/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None
            b = p.chromium.launch(executable_path=exe, args=[
                "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
                "--enable-webgl", "--no-proxy-server"])
            pg = b.new_page(viewport={"width": W, "height": H})
            errors = []
            pg.on("pageerror", lambda e: errors.append(str(e)))
            pg.on("console", lambda m: errors.append(m.text) if m.type == "error" and "404" not in m.text else None)
            pg.goto(f"http://127.0.0.1:{PORT}/index.html?ep={ep_js}")
            try:
                pg.wait_for_function("window.ready === true", timeout=90000)
            except Exception:
                raise RuntimeError("3D page did not load: " + " | ".join(errors))
            for T in times:
                r = pg.evaluate(f"window.renderAt({T})")
                if errors:
                    raise RuntimeError("3D page error: " + " | ".join(errors))
                buf = np.frombuffer(base64.b64decode(r["img"].split(",", 1)[1]), np.uint8)
                yield T, cv2.imdecode(buf, cv2.IMREAD_COLOR), r["pts"]
            b.close()
    finally:
        srv.shutdown()


def stills(ep_js, ui_frame, times, out_jpg, cols=5):
    ims = [cv2.resize(ui_frame(img, pts, T)[..., :3], (360, 640), interpolation=cv2.INTER_AREA)
           for T, img, pts in frames(ep_js, times)]
    cols = min(cols, len(ims)); rows = (len(ims) + cols - 1) // cols
    sheet = np.zeros((640 * rows, 360 * cols, 3), np.uint8)
    for k, im in enumerate(ims):
        sheet[640 * (k // cols):640 * (k // cols + 1), 360 * (k % cols):360 * (k % cols + 1)] = im
    cv2.imwrite(out_jpg, sheet)
    return out_jpg


def video(ep_js, ui_frame, total, audio, out_mp4, crf=19):
    n = int(round(total * FPS))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-", "-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "160k", "-shortest",
           "-c:v", "libx264", "-preset", "veryfast", "-crf", str(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart",
           out_mp4]
    pr = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    for k, (T, img, pts) in enumerate(frames(ep_js, [j / FPS for j in range(n)])):
        pr.stdin.write(ui_frame(img, pts, T).tobytes())
        if k % 150 == 0:
            print(f"frame {k}/{n}  {time.time() - t0:.0f}s", flush=True)
    pr.stdin.close()
    if pr.wait() != 0:
        raise RuntimeError("ffmpeg failed")
    return out_mp4
