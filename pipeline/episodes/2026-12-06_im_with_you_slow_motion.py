# Episode 2026-12-06 (TREND PHYSICS #12): Avril Lavigne "I'm With You" slow-motion trend -> how phone slow-mo works
# (camera records many frames per second (240), plays them back at 30 -> 8x the frames = 8x slower; each frame can
#  only be exposed for at most 1/240 s -> less light per frame -> indoor slow-mo darker/grainier; many lamps pulse with
#  the AC mains at twice its frequency (100 Hz on 50 Hz, 120 Hz on 60 Hz) -> slow-mo reveals the flicker).
# Run from a work dir containing timing.json.
import os, sys, math, json, random
sys.path.insert(0, '/home/claude/sbtt-videos/pipeline')
import sbtt_style as R
from PIL import Image, ImageDraw

W, H, FPS = R.W, R.H, R.FPS
WHITE, YEL, PINK, CYAN, ORANGE, GREEN, BG = R.WHITE, R.YEL, R.PINK, R.CYAN, R.ORANGE, R.GREEN, R.BG
font, ease, clamp, arrow, caption = R.font, R.ease, R.clamp, R.arrow, R.caption
TM = json.load(open("timing.json"))
S = [l["start"] for l in TM["lines"]]
TOTAL = TM["total"]
BLACK = (0, 0, 0)
RED = (255, 60, 60)
PANEL = (10, 12, 22)
EP = 12

CAPS = [
    "*Slow-mo* *\"I'm* *With* *You\"* moment. How does your phone slow down *time?*",
    "It doesn't. It shoots *240* *pictures* a second...",
    "...then plays them back at *30.*",
    "*8x* the frames: every move lasts *8x* *longer.*",
    "Catch: each frame gets *less* *light,* so indoor slow-mo looks *darker.*",
    "Lamps *pulse* with the power line, about *100x* a second. Slow-mo sees the *flicker.*",
    "So for your *\"I'm* *With* *You\"* walk, find *daylight.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[2]), ("s3", S[2], S[3]), ("s4", S[3], S[4]),
          ("s5", S[4], S[5]), ("s6", S[5], S[6]), ("s7", S[6], TOTAL)]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def base(T):
    """Background; series banner 'TREND PHYSICS #12' only from 2 s on (retention rule)."""
    if R._bg is None:
        R._bg = R.make_bg()
    im = R._bg.copy()
    d = ImageDraw.Draw(im)
    if T >= 2.0:
        k = ease((T - 2.0) / 0.3)
        txt_ = f"TREND PHYSICS #{EP}"
        f = font(38)
        tw = d.textlength(txt_, font=f)
        x0 = (W - tw) / 2
        y0 = 238 - (1 - k) * 30
        d.rounded_rectangle([x0 - 30, y0, x0 + tw + 30, y0 + 62], radius=31, fill=YEL)
        d.text((x0, y0 + 4), txt_, font=f, fill=BG)
    return im, d


def cur_caption(im, T):
    i = max([j for j in range(len(S)) if S[j] - 0.1 <= T] or [0])
    t_in = -1.0 if i == 0 else S[i] - 0.1
    caption(im, CAPS[i], t_in, T, y=1380, size=56, maxw=800)


def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)


def note(d, x, y, s=1.0, col=YEL):
    d.ellipse([x - 16 * s, y - 11 * s, x + 16 * s, y + 11 * s], fill=col, outline=BLACK, width=3)
    d.line([(x + 14 * s, y), (x + 14 * s, y - 60 * s)], fill=col, width=int(7 * s))
    d.line([(x + 14 * s, y - 60 * s), (x + 36 * s, y - 44 * s)], fill=col, width=int(7 * s))


def signature(d, t, t_in=0.0, y=330, notes=True):
    """Trend signature: the song 'I'm With You' + slow-motion -> big on-screen title + floating (slow) notes."""
    if t < t_in:
        return
    k = ease((t - t_in) / 0.3) if t_in > -0.5 else 1.0
    sz = int(84 * (0.85 + 0.15 * k))
    txt(d, (540, y), "\"I'M WITH YOU\"", sz, WHITE, anchor="ma", sw=8)
    if notes:
        for j, (nx, ph) in enumerate([(110, 0.0), (960, 1.3)]):
            yy = y + 150 + 25 * math.sin(t * 1.2 + ph)
            note(d, nx, yy, 0.9, [YEL, PINK][j])


def slowmo_badge(d, x, y, k=1.0, label="SLOW-MO"):
    f = font(int(46 * (0.6 + 0.4 * k)))
    tw = d.textlength(label, font=f)
    d.rounded_rectangle([x - tw / 2 - 60, y, x + tw / 2 + 24, y + 70], radius=35, fill=RED, outline=BLACK, width=4)
    d.ellipse([x - tw / 2 - 44, y + 23, x - tw / 2 - 20, y + 47], fill=WHITE)
    d.text((x - tw / 2 + 2, y + 35), label, font=f, fill=WHITE, anchor="lm")


def person(d, cx, cy, sc=1.0, ph=0.0, col=WHITE, hair=YEL):
    """Walking stick figure (long hair flowing, the slow-mo walk). ph = walk phase."""
    s = sc
    lw = int(12 * s)
    head = (cx, cy - 230 * s)
    # hair flowing back
    flow = 10 * math.sin(ph * 0.5)
    d.polygon([(cx - 34 * s, cy - 250 * s), (cx + 30 * s, cy - 262 * s), (cx + 40 * s, cy - 215 * s),
               (cx + (80 + flow) * s, cy - 150 * s), (cx + (40 + flow) * s, cy - 160 * s), (cx - 10 * s, cy - 200 * s)],
              fill=hair, outline=BLACK)
    d.ellipse([head[0] - 32 * s, head[1] - 32 * s, head[0] + 32 * s, head[1] + 32 * s], outline=col, width=lw)
    hip = (cx, cy - 20 * s)
    neck = (cx, cy - 195 * s)
    d.line([neck, hip], fill=col, width=lw)
    sw = math.sin(ph)
    for sg in (1, -1):
        knee = (cx + sg * sw * 40 * s, cy + 55 * s)
        foot = (cx + sg * sw * 75 * s, cy + 125 * s)
        d.line([hip, knee, foot], fill=col, width=lw, joint="curve")
        hand = (cx - sg * sw * 60 * s, cy - 50 * s)
        d.line([(cx, cy - 165 * s), hand], fill=col, width=int(10 * s))


def camera(d, x, y, sc=1.0, rec=True, t=0.0):
    w, h = 110 * sc, 72 * sc
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=int(14 * sc), fill=(40, 46, 70), outline=CYAN, width=5)
    d.rectangle([x - w / 4, y - h / 2 - 14 * sc, x + w / 8, y - h / 2], fill=CYAN)
    r = 22 * sc
    d.ellipse([x - r, y - r, x + r, y + r], fill=(15, 18, 30), outline=WHITE, width=4)
    if rec and int(t * 2) % 2 == 0:
        d.ellipse([x + w / 2 - 22 * sc, y - h / 2 + 8 * sc, x + w / 2 - 8 * sc, y - h / 2 + 22 * sc], fill=RED)


def orbit_scene(d, t, cx=540, cy=820, sc=1.15, ang0=0.0, speed=0.9, bright=1.0):
    """Person walking in slow motion while a camera orbits around her (the trend's signature camera move)."""
    rx, ry = 330, 90
    oy = cy + 60
    a = ang0 + t * speed
    camx, camy = cx + rx * math.cos(a), oy + ry * math.sin(a)
    behind = math.sin(a) < 0
    # orbit path (dashed)
    for i in range(36):
        if i % 2 == 0:
            a0 = 360 * i / 36
            d.arc([cx - rx, oy - ry, cx + rx, oy + ry], a0, a0 + 360 / 36, fill=(90, 110, 160), width=4)
    if behind:
        camera(d, camx, camy, 0.8, t=t)
    # ghost trails = slow motion
    col = tuple(int(c * bright) for c in WHITE)
    for g in (2, 1):
        gc = tuple(int(c * 0.25 * bright) for c in (120, 140, 200))
        person(d, cx - 22 * g, cy, sc, ph=t * 1.6 + 1.0 - 0.35 * g, col=gc, hair=gc)
    person(d, cx, cy, sc, ph=t * 1.6 + 1.0, col=col, hair=tuple(int(c * bright) for c in YEL))
    if not behind:
        camera(d, camx, camy, 1.0, t=t)


def cta(im, T):
    if not (CTA_A <= T < CTA_B):
        return
    d = ImageDraw.Draw(im)
    k = ease((T - CTA_A) / 0.3)
    w = 840
    x0 = 540 - w / 2
    y0 = 1252 + (1 - k) * 30
    d.rounded_rectangle([x0, y0, x0 + w, y0 + 96], radius=48, fill=PINK, outline=BLACK, width=5)
    d.text((540, y0 + 48), f"FOLLOW: #{EP + 1} DROPS TOMORROW", font=font(42), fill=WHITE, anchor="mm",
           stroke_width=5, stroke_fill=BLACK)


def mini_frame(d, x, y, w, h, ph, bright=1.0, noise=0.0, rng=None):
    """Tiny film frame showing the walker at phase ph."""
    bgc = tuple(int(c * bright) for c in (60, 80, 130))
    d.rectangle([x, y, x + w, y + h], fill=bgc, outline=WHITE, width=2)
    pc = tuple(int(c * bright) for c in WHITE)
    cx, cy = x + w / 2, y + h * 0.62
    s = h / 380
    person(d, cx, cy, s, ph=ph, col=pc, hair=tuple(int(c * bright) for c in YEL))
    if noise and rng:
        for _ in range(int(noise)):
            px, py = x + rng.random() * w, y + rng.random() * h
            g = int(80 + rng.random() * 120)
            d.point((px, py), fill=(g, g, g))
            d.point((px + 1, py), fill=(g, g, g))


# ---------------- s1: hook ----------------
def s1(t, T):
    im, d = base(T)
    signature(d, t, -1.0, y=330)
    orbit_scene(d, t, ang0=0.6)
    if t > 0.9:
        slowmo_badge(d, 540, 470, ease((t - 0.9) / 0.3))
    if t > 2.3:
        kk = ease((t - 2.3) / 0.3)
        txt(d, (900, 760), "?", int(200 * kk) + 1, PINK, anchor="mm", sw=9)
    cur_caption(im, T)
    return im


# ---------------- s2: recording 240 frames in one second ----------------
def stopwatch(d, x, y, r, frac, col=YEL):
    d.ellipse([x - r, y - r, x + r, y + r], fill=PANEL, outline=WHITE, width=6)
    d.rectangle([x - 14, y - r - 26, x + 14, y - r], fill=WHITE)
    d.pieslice([x - r + 12, y - r + 12, x + r - 12, y + r - 12], -90, -90 + 360 * frac, fill=col)
    a = -math.pi / 2 + 2 * math.pi * frac
    d.line([(x, y), (x + (r - 16) * math.cos(a), y + (r - 16) * math.sin(a))], fill=WHITE, width=6)


def s2(t, T):
    im, d = base(T)
    L = S[2] - S[1]
    txt(d, (540, 345), "RECORDING", 64, RED, anchor="ma")
    frac = clamp((t - 0.2) / (L - 0.9))
    stopwatch(d, 230, 560, 105, frac)
    txt(d, (230, 690), "1 second", 40, YEL, anchor="ma", sw=4)
    n = int(240 * frac)
    txt(d, (700, 470), f"{n}", 150, YEL if n < 240 else GREEN, anchor="ma", sw=8)
    txt(d, (700, 640), "frames", 48, WHITE, anchor="ma", sw=4)
    # grid of frames filling up: 16 x 15 = 240 small cells
    gx0, gy0, cw, ch = 140, 780, 50, 26
    for i in range(n):
        r_, c_ = divmod(i, 16)
        x, y = gx0 + c_ * cw, gy0 + r_ * ch
        col = CYAN if i < n - 8 else YEL
        d.rectangle([x, y, x + cw - 6, y + ch - 6], fill=col)
    if n >= 240 and t > L - 0.7:
        txt(d, (540, 1180), "240 every second!", 52, GREEN, anchor="ma", sw=6)
    cur_caption(im, T)
    return im


# ---------------- s3: playback at 30 per second ----------------
def s3(t, T):
    im, d = base(T)
    L = S[3] - S[2]
    txt(d, (540, 345), "PLAYBACK", 64, GREEN, anchor="ma")
    # screen
    d.rounded_rectangle([190, 460, 890, 860], radius=30, fill=PANEL, outline=WHITE, width=6)
    # film strip sliding slowly under the screen
    off = (t * 90) % 170
    for i in range(-1, 7):
        x = 60 + i * 170 - off
        d.rectangle([x, 920, x + 150, 1020], fill=(30, 36, 60), outline=WHITE, width=3)
        mini_frame(d, x + 10, 930, 130, 80, ph=(i + t * 0.53) * 0.3)
    d.rectangle([40, 905, 1040, 915], fill=WHITE)
    d.rectangle([40, 1025, 1040, 1035], fill=WHITE)
    # big walker on screen, moving slowly
    person(d, 540, 760, 1.0, ph=t * 0.8 + 1.0)
    txt(d, (540, 1080), "30 per second", 58, YEL, anchor="ma", sw=6)
    if t > 1.0:
        slowmo_badge(d, 540, 1170, ease((t - 1.0) / 0.3), "SLOWER")
    cur_caption(im, T)
    return im


# ---------------- s4: 240/30 = 8 -> 1 s becomes 8 s ----------------
def s4(t, T):
    im, d = base(T)
    L = S[4] - S[3]
    k1 = ease(t / 0.35)
    txt(d, (540, 360), "240 / 30", int(110 * (0.7 + 0.3 * k1)), WHITE, anchor="ma", sw=8)
    if t > 0.7:
        k2 = ease((t - 0.7) / 0.3)
        txt(d, (540, 500), "= 8x SLOWER", int(96 * (0.6 + 0.4 * k2)), YEL, anchor="ma", sw=8)
    if t > 1.4:
        # real time bar
        txt(d, (120, 700), "real life", 42, CYAN, anchor="la", sw=4)
        d.rounded_rectangle([120, 760, 120 + 100, 810], radius=12, fill=CYAN)
        txt(d, (240, 760), "1 s", 42, CYAN, anchor="la", sw=4)
    if t > 2.0:
        u = ease((t - 2.0) / 1.2)
        txt(d, (120, 880), "on screen", 42, PINK, anchor="la", sw=4)
        d.rounded_rectangle([120, 940, 120 + 100 + 700 * u, 990], radius=12, fill=PINK)
        for j in range(1, 9):
            if u * 8 >= j:
                xx = 120 + 100 * j * (800 / 800) * (8 / 8)
                d.line([(120 + j * 100, 940), (120 + j * 100, 990)], fill=BG, width=4)
        if u > 0.95:
            txt(d, (540, 1020), "8 s", 56, PINK, anchor="ma", sw=5)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s5: less light per frame ----------------
def s5(t, T):
    im, d = base(T)
    L = S[5] - S[4]
    txt(d, (540, 345), "LIGHT PER FRAME", 60, YEL, anchor="ma")
    rng = random.Random(int(t * 30))
    # top: normal video (1/30 s window), bottom: slow-mo (1/240 s window)
    phase2 = t > 1.8
    rows = [("normal", 1 / 30, 1.0, 0, 470), ("slow-mo", 1 / 240, 0.38, 140, 800)]
    for label, win, br, noise, y in rows:
        if label == "slow-mo" and not phase2:
            continue
        k = ease((t - (1.8 if label == "slow-mo" else 0.0)) / 0.3)
        txt(d, (90, y), label, 44, WHITE if label == "normal" else RED, anchor="la", sw=4)
        # light rays into a bucket proportional to window
        bx, by, bw, bh = 110, y + 70, 380, 160
        d.rectangle([bx, by, bx + bw, by + bh], outline=WHITE, width=4)
        fill = (bw - 8) * (1.0 if label == "normal" else 0.125) * k
        d.rectangle([bx + 4, by + 4, bx + 4 + fill, by + bh - 4], fill=YEL)
        txt(d, (bx + bw / 2, by + bh + 10), "1/30 s" if label == "normal" else "1/240 s", 40, YEL, anchor="ma", sw=4)
        mini_frame(d, 600, y + 40, 330, 230, ph=t, bright=br, noise=noise if k > 0.5 else 0, rng=rng)
    if t > L - 1.4:
        txt(d, (765, 1120), "darker + grainier", 44, RED, anchor="ma", sw=5)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s6: lamp flicker ----------------
def bulb(d, x, y, b):
    g = int(60 + 195 * b)
    col = (g, int(g * 0.85), int(60 + 80 * b))
    if b > 0.3:
        for j in range(8):
            a = j * math.pi / 4
            d.line([(x + 80 * math.cos(a), y + 80 * math.sin(a)), (x + (80 + 40 * b) * math.cos(a), y + (80 + 40 * b) * math.sin(a))],
                   fill=YEL, width=6)
    d.ellipse([x - 60, y - 60, x + 60, y + 60], fill=col, outline=BLACK, width=4)
    d.rectangle([x - 30, y + 55, x + 30, y + 95], fill=(150, 150, 170), outline=BLACK, width=3)


def s6(t, T):
    im, d = base(T)
    L = S[6] - S[5]
    txt(d, (540, 345), "LAMP FLICKER", 62, ORANGE, anchor="ma")
    # bulb brightness ~ |sin| of the mains (shown very slowed down)
    b = abs(math.sin(t * 2.2))
    bulb(d, 200, 560, b)
    txt(d, (200, 690), "power line", 36, WHITE, anchor="ma", sw=4)
    # waveform graph
    gx0, gx1, gy = 360, 990, 580
    pts = []
    for i in range(160):
        x = gx0 + (gx1 - gx0) * i / 159
        ph = (i / 159) * 4 * math.pi
        pts.append((x, gy + 70 - 140 * abs(math.sin(ph))))
    reveal = clamp(t / 1.0)
    d.line(pts[:max(2, int(160 * reveal))], fill=ORANGE, width=6)
    d.line([(gx0, gy + 72), (gx1, gy + 72)], fill=(120, 130, 170), width=3)
    txt(d, (675, 670), "brightness", 34, ORANGE, anchor="ma", sw=4)
    if t > 1.3:
        k = ease((t - 1.3) / 0.3)
        txt(d, (540, 760), "~100x per second", int(60 * (0.7 + 0.3 * k)), YEL, anchor="ma", sw=6)
    # slow-mo frames sample the wave -> strip of light/dark frames
    if t > 2.6:
        n = min(10, int((t - 2.6) / 0.15) + 1)
        for i in range(n):
            ph = i * (4 * math.pi / 10) + 0.3
            br = 0.25 + 0.75 * abs(math.sin(ph))
            x = gx0 + (gx1 - gx0) * (ph / (4 * math.pi))
            y = gy + 70 - 140 * abs(math.sin(ph))
            d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=CYAN, outline=BLACK, width=2)
            fx = 100 + i * 82
            mini_frame(d, fx, 880, 74, 120, ph=i * 0.2, bright=br)
        txt(d, (540, 1040), "slow-mo frames", 40, CYAN, anchor="ma", sw=4)
    if t > 4.4:
        k = ease((t - 4.4) / 0.3)
        txt(d, (540, 1120), "= FLICKER", int(70 * (0.6 + 0.4 * k)), RED, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s7: daylight -> loops back into s1 ----------------
def s7(t, T):
    im, d = base(T)
    L = TOTAL - S[6]
    signature(d, t, -1.0, y=330)
    # sun top-right with rotating rays
    sx, sy = 870, 560
    for j in range(12):
        a = j * math.pi / 6 + t * 0.6
        d.line([(sx + 70 * math.cos(a), sy + 70 * math.sin(a)), (sx + 110 * math.cos(a), sy + 110 * math.sin(a))], fill=YEL, width=8)
    d.ellipse([sx - 58, sy - 58, sx + 58, sy + 58], fill=YEL, outline=BLACK, width=4)
    orbit_scene(d, t, ang0=0.6 - L * 0.9 + 0.0, bright=1.0)
    if 0.2 < t < L - 0.6:
        k = ease((t - 0.2) / 0.3)
        txt(d, (540, 1100), "DAYLIGHT", int(70 * (0.6 + 0.4 * k)), GREEN, anchor="ma", sw=7)
    if t > L - 0.6:
        slowmo_badge(d, 540, 470, 1.0)
    cur_caption(im, T)
    return im


FN = dict(s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s6=s6, s7=s7)

if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        ims = []
        for a in sys.argv[2:]:
            nm, tt = a.split("@"); tt = float(tt)
            st = [x[1] for x in SCENES if x[0] == nm][0]
            ims.append(FN[nm](tt, st + tt).convert("RGB").resize((540, 960)))
        m = Image.new("RGB", (540 * len(ims), 960))
        for i, x in enumerate(ims): m.paste(x, (540 * i, 0))
        m.save("out/contact.png")
    else:
        for nm in sys.argv[2:]:
            a, b = [(x[1], x[2]) for x in SCENES if x[0] == nm][0]
            R.render_scene(lambda lt, gt: FN[nm](lt, gt), a, b, f"out/{nm}.mp4")
