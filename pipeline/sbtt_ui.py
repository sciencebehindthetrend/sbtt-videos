"""SBTT 2D UI layer drawn over the 3D frames: captions, series banner, CTA pill, titles with a soft glow,
felt-gauge, comic burst, labels. cairo antialiased; frames are BGRA uint8 (1080x1920)."""
import math, random, subprocess
import numpy as np, cv2, cairocffi as cairo

W, H, FPS = 1080, 1920, 30
FONT = "Poppins"

def hexc(h, a=1.0):
    h = h.lstrip("#")
    return (int(h[0:2], 16) / 255, int(h[2:4], 16) / 255, int(h[4:6], 16) / 255, a)

INK = hexc("1a0f2e")
WHITE = hexc("f7f5ff")
YEL = hexc("ffd23f")
PINK = hexc("ff4d8d")
CYAN = hexc("3ddcff")
ORANGE = hexc("ff8c28")
GREEN = hexc("5ae68c")
PURPLE = hexc("b478ff")
RED = hexc("ff4150")

def ease(x):
    x = max(0.0, min(1.0, x)); return 1 - (1 - x) ** 3
def clamp(x, a=0.0, b=1.0):
    return max(a, min(b, x))
def mix(c1, c2, k):
    return tuple(a + (b - a) * k for a, b in zip(c1, c2))

# ---------------- background ----------------
_grad = None
def _gradient():
    global _grad
    if _grad is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        r = np.sqrt(((xx - 540) / 900) ** 2 + ((yy - 820) / 1150) ** 2)
        k = np.clip(r, 0, 1)[..., None]
        inner = np.array([92, 30, 70], np.float32)   # BGR of #461e5c
        outer = np.array([30, 10, 16], np.float32)   # BGR of #100a1e
        _grad = (inner * (1 - k) + outer * k).astype(np.uint8)
    return _grad

def background(T, tint=PURPLE, strength=1.0, cy=820):
    """gradient + rotating sunburst tinted by `tint` (mood colour). Returns BGRA."""
    g = _gradient()
    sw, sh = W // 4, H // 4
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, sw, sh)
    c = cairo.Context(s)
    c.translate(sw / 2, cy / 4)
    c.rotate(T * 0.15)
    n = 18
    for i in range(n):
        a0 = 2 * math.pi * i / n
        c.move_to(0, 0)
        c.arc(0, 0, 700, a0, a0 + math.pi / n)
        c.close_path()
    rg = cairo.RadialGradient(0, 0, 0, 0, 0, 520)
    rg.add_color_stop_rgba(0, tint[0], tint[1], tint[2], 0.55 * strength)
    rg.add_color_stop_rgba(1, tint[0], tint[1], tint[2], 0.0)
    c.set_source(rg); c.fill()
    # centre bloom
    rg = cairo.RadialGradient(0, 0, 0, 0, 0, 160)
    rg.add_color_stop_rgba(0, tint[0], tint[1], tint[2], 0.35 * strength)
    rg.add_color_stop_rgba(1, tint[0], tint[1], tint[2], 0)
    c.set_source(rg); c.paint()
    s.flush()
    small = np.ndarray((sh, sw, 4), np.uint8, s.get_data())
    big = cv2.resize(small[..., :3], (W, H), interpolation=cv2.INTER_LINEAR)
    big = cv2.GaussianBlur(big, (0, 0), 3)
    out = np.empty((H, W, 4), np.uint8)
    out[..., :3] = cv2.add(g, big)
    out[..., 3] = 255
    return out

# ---------------- frame composition ----------------
class Frame:
    def __init__(self, bg):
        self.bg = bg
        self.layer = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
        self.c = cairo.Context(self.layer)
        self.c.set_line_cap(cairo.LINE_CAP_ROUND)
        self.c.set_line_join(cairo.LINE_JOIN_ROUND)

    def compose(self, glow=0.9):
        self.layer.flush()
        L = np.ndarray((H, W, 4), np.uint8, self.layer.get_data())
        a = L[..., 3:4]
        inv = cv2.merge([255 - L[..., 3]] * 3)
        base = cv2.multiply(self.bg[..., :3], inv, scale=1 / 255)
        rgb = cv2.add(base, L[..., :3])
        if glow > 0:
            sm = cv2.resize(L[..., :3], (W // 4, H // 4), interpolation=cv2.INTER_AREA)
            sm = cv2.GaussianBlur(sm, (0, 0), 7)
            gl = cv2.resize(sm, (W, H), interpolation=cv2.INTER_LINEAR)
            rgb = cv2.addWeighted(rgb, 1.0, gl, glow, 0)
        out = np.empty((H, W, 4), np.uint8)
        out[..., :3] = rgb; out[..., 3] = 255
        self.out = out
        s = cairo.ImageSurface.create_for_data(out.reshape(-1).data, cairo.FORMAT_ARGB32, W, H)
        self.ui = cairo.Context(s); self.ui_s = s
        self.ui.set_line_cap(cairo.LINE_CAP_ROUND); self.ui.set_line_join(cairo.LINE_JOIN_ROUND)
        return self.ui

    def done(self):
        self.ui_s.flush()
        return self.out

# ---------------- drawing primitives ----------------
def src(c, col):
    c.set_source_rgba(*col)

def poly(c, pts, w, col, outline=INK, ow=10):
    for lw, cc in ((w + ow, outline), (w, col)):
        if cc is None: continue
        c.move_to(*pts[0])
        for p in pts[1:]: c.line_to(*p)
        c.set_line_width(lw); src(c, cc); c.stroke()

def circle(c, x, y, r, col, outline=INK, ow=8):
    c.arc(x, y, r, 0, 2 * math.pi)
    src(c, col); c.fill_preserve()
    if outline:
        c.set_line_width(ow); src(c, outline); c.stroke()
    else:
        c.new_path()

def rrect(c, x, y, w, h, r):
    c.new_sub_path()
    c.arc(x + w - r, y + r, r, -math.pi / 2, 0)
    c.arc(x + w - r, y + h - r, r, 0, math.pi / 2)
    c.arc(x + r, y + h - r, r, math.pi / 2, math.pi)
    c.arc(x + r, y + r, r, math.pi, 3 * math.pi / 2)
    c.close_path()

def text(c, x, y, s, size, col, anchor="c", stroke=8, outline=INK, weight=cairo.FONT_WEIGHT_BOLD):
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, weight)
    c.set_font_size(size)
    e = c.text_extents(s)
    fe = c.font_extents()
    tx = {"c": x - e[4] / 2, "l": x, "r": x - e[4]}[anchor]
    ty = y + (fe[0] - fe[1]) / 2   # vertical centre on y
    c.move_to(tx, ty)
    c.text_path(s)
    if stroke:
        c.set_line_width(stroke); src(c, outline); c.stroke_preserve()
    src(c, col); c.fill()
    return e[4]

def arrow(c, p0, p1, col, w=18, head=44):
    ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    L = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
    if L < 4: return
    bx, by = p1[0] - head * 0.8 * math.cos(ang), p1[1] - head * 0.8 * math.sin(ang)
    poly(c, [p0, (bx, by)], w, col)
    pts = [p1, (bx + head * 0.6 * math.cos(ang + math.pi / 2), by + head * 0.6 * math.sin(ang + math.pi / 2)),
           (bx + head * 0.6 * math.cos(ang - math.pi / 2), by + head * 0.6 * math.sin(ang - math.pi / 2))]
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path()
    src(c, col); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()

def sparkles(c, T, n=22, seed=3, col=YEL, area=(60, 380, 1020, 1250)):
    rnd = random.Random(seed)
    for i in range(n):
        x = rnd.uniform(area[0], area[2]); y = rnd.uniform(area[1], area[3])
        ph = rnd.uniform(0, 6.28); sp = rnd.uniform(1.5, 3.5)
        k = max(0.0, math.sin(T * sp + ph))
        r = (6 + 14 * rnd.random()) * k
        if r < 1: continue
        c.move_to(x, y - r); c.line_to(x + r * 0.25, y - r * 0.25); c.line_to(x + r, y)
        c.line_to(x + r * 0.25, y + r * 0.25); c.line_to(x, y + r); c.line_to(x - r * 0.25, y + r * 0.25)
        c.line_to(x - r, y); c.line_to(x - r * 0.25, y - r * 0.25); c.close_path()
        src(c, (col[0], col[1], col[2], 0.9)); c.fill()

def burst(c, cx, cy, k, label="YEAH BOI!", size=92, col=YEL, fill=PINK):
    if k <= 0: return
    sc = 0.5 + 0.5 * ease(k) + 0.06 * math.sin(k * 20) * (1 - clamp(k))
    n = 14
    c.new_path()
    for i in range(2 * n):
        r = (165 if i % 2 == 0 else 112) * sc
        a = math.pi * i / n + 0.1
        x, y = cx + r * 1.6 * math.cos(a), cy + r * 0.82 * math.sin(a)
        (c.move_to if i == 0 else c.line_to)(x, y)
    c.close_path()
    src(c, fill); c.fill_preserve(); c.set_line_width(9); src(c, INK); c.stroke()
    text(c, cx, cy, label, size * sc, col, stroke=10)

def glass_meter(c, f, amp, x=930, y0=560, y1=1040, label=True):
    """felt-weight gauge, f=1 normal"""
    rrect(c, x - 40, y0, 80, y1 - y0, 40)
    src(c, (1, 1, 1, 0.08)); c.fill_preserve(); c.set_line_width(5); src(c, (1, 1, 1, 0.85)); c.stroke()
    ym = (y0 + y1) / 2
    poly(c, [(x - 56, ym), (x + 56, ym)], 5, WHITE, outline=None)
    fy = ym - (f - 1) / (amp + 0.5) * (y1 - y0) / 2
    fy = max(y0 + 22, min(y1 - 22, fy))
    col = ORANGE if f > 1.12 else (CYAN if f < 0.88 else GREEN)
    rrect(c, x - 24, min(fy, ym), 48, abs(fy - ym) + 0.1, 14); src(c, col); c.fill()
    circle(c, x, fy, 32, col, ow=6)
    circle(c, x - 10, fy - 10, 9, (1, 1, 1, 0.75), outline=None)
    # glass highlight
    poly(c, [(x - 22, y0 + 40), (x - 22, y1 - 40)], 6, (1, 1, 1, 0.18), outline=None)
    if label:
        text(c, x, y0 - 40, "FELT", 34, WHITE, stroke=6)
        text(c, x, y1 + 40, "WEIGHT", 34, WHITE, stroke=6)

# ---------------- captions / UI (no glow) ----------------
def caption(c, s, y=1400, size=58, maxw=860, k=1.0):
    words = [(w.strip("*"), w.startswith("*") or w.endswith("*")) for w in s.split()]
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(size)
    sp = c.text_extents(" ")[4]
    lines, cur, cw = [], [], 0
    for w, hl in words:
        ww = c.text_extents(w)[4]
        if cur and cw + sp + ww > maxw:
            lines.append((cur, cw)); cur, cw = [], 0
        cw = cw + (sp if cur else 0) + ww; cur.append((w, hl, ww))
    if cur: lines.append((cur, cw))
    lh = size * 1.22
    y0 = y - lh * (len(lines) - 1) / 2 + (1 - k) * 30
    wmax = max(l[1] for l in lines)
    c.push_group()
    rrect(c, 540 - wmax / 2 - 36, y0 - lh / 2 - 16, wmax + 72, lh * len(lines) + 32, 34)
    src(c, (0.06, 0.03, 0.12, 0.72)); c.fill()
    for i, (ln, lw) in enumerate(lines):
        x = 540 - lw / 2
        for w, hl, ww in ln:
            text(c, x, y0 + i * lh, w, size, YEL if hl else WHITE, anchor="l", stroke=7)
            x += ww + sp
    c.pop_group_to_source(); c.paint_with_alpha(clamp(k * 1.5))

def banner(c, s, T, t_in=2.0, y=268):
    if T < t_in: return
    k = ease((T - t_in) / 0.3)
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(38)
    tw = c.text_extents(s)[4]
    yy = y - (1 - k) * 30
    rrect(c, 540 - tw / 2 - 32, yy - 32, tw + 64, 64, 32)
    lg = cairo.LinearGradient(0, yy - 32, 0, yy + 32)
    lg.add_color_stop_rgba(0, 1, 0.9, 0.45, 1); lg.add_color_stop_rgba(1, 1, 0.72, 0.1, 1)
    c.set_source(lg); c.fill()
    text(c, 540, yy, s, 38, INK, stroke=0)

def pill(c, s, y, col=PINK, size=38, k=1.0):
    c.select_font_face(FONT, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_font_size(size)
    tw = c.text_extents(s)[4]
    yy = y + (1 - k) * 30
    rrect(c, 540 - tw / 2 - 40, yy - 44, tw + 80, 88, 44)
    src(c, col); c.fill_preserve(); c.set_line_width(5); src(c, INK); c.stroke()
    text(c, 540, yy, s, size, WHITE, stroke=6)

# ---------------- rendering ----------------
def render(frame_fn, total, out_mp4, audio=None):
    n = int(round(total * FPS))
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgra", "-s", f"{W}x{H}", "-r", str(FPS),
           "-i", "-"]
    if audio: cmd += ["-i", audio, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "160k", "-shortest"]
    cmd += ["-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
            out_mp4]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame_fn(i / FPS).tobytes())
    p.stdin.close(); p.wait()
