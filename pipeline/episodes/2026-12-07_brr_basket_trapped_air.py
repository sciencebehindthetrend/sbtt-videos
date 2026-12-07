# Episode 2026-12-07 (TREND PHYSICS #13): "Brr basket" / "burr basket" trend (cozy winter gift basket filled item by
# item: fluffy socks, blanket, cocoa...) -> why a blanket keeps you warm.
# Physics: a blanket produces no heat; your body does (~100 W at rest). Heat leaves by conduction + convection into the
# surrounding air (faster when the air moves). Fibers trap small pockets of still air, which can't flow (no convection)
# and still air is a very poor conductor (water conducts ~20x better: ~0.6 vs ~0.026 W/m.K) -> wet socks feel cold
# because water fills the pockets. So the insulation is the trapped air.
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
BLUE = (70, 140, 255)
PANEL = (10, 12, 22)
WICKER = (196, 140, 80)
WICKER_D = (140, 95, 50)
EP = 13

CAPS = [
    "*Brrr* *basket* season! But that blanket makes *ZERO* heat.",
    "*You* do: about *100* *watts,* like an old *light* *bulb.*",
    "That heat leaks into the *air,* *faster* when the air *moves.*",
    "Fluffy fibers *trap* tiny pockets of air that *can't* *flow.*",
    "Still air *barely* carries heat. *Water* carries it *~20x* better.",
    "That's why *wet* *socks* feel *freezing:* water floods the pockets.",
    "So the warmest thing in your *brrr* *basket?* *Trapped* *air.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[2]), ("s3", S[2], S[3]), ("s4", S[3], S[4]),
          ("s5", S[4], S[5]), ("s6", S[5], S[6]), ("s7", S[6], TOTAL)]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def base(T):
    """Background; series banner 'TREND PHYSICS #13' only from 2 s on (retention rule)."""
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


def brrr(d, t, x=540, y=330, size=110):
    """Trend signature: shivering 'BRRR' wordmark (letters jitter like teeth chattering) + snowflakes."""
    word = "BRRR"
    f = font(size)
    tw = d.textlength(word, font=f)
    xx = x - tw / 2
    for i, c in enumerate(word):
        jx = 5 * math.sin(t * 47 + i * 1.7)
        jy = 5 * math.sin(t * 53 + i * 2.3)
        d.text((xx + jx, y + jy), c, font=f, fill=CYAN, stroke_width=8, stroke_fill=BLACK)
        xx += d.textlength(word[:i + 2], font=f) - d.textlength(word[:i + 1], font=f)
    for j, (sx, ph) in enumerate([(150, 0.0), (930, 1.9), (250, 3.1), (830, 4.4)]):
        sy = y + 40 + ((t * 60 + ph * 70) % 160)
        snowflake(d, sx, sy, 22 if j < 2 else 15, t + ph)


def snowflake(d, x, y, r, t):
    for j in range(3):
        a = t * 1.5 + j * math.pi / 3
        dx, dy = r * math.cos(a), r * math.sin(a)
        d.line([(x - dx, y - dy), (x + dx, y + dy)], fill=WHITE, width=4)


def basket(d, cx, cy, sc=1.0):
    """Wicker basket (front), drawn after its contents."""
    w, h = 380 * sc, 200 * sc
    top = cy - h / 2
    d.polygon([(cx - w / 2, top), (cx + w / 2, top), (cx + w / 2 - 40 * sc, top + h), (cx - w / 2 + 40 * sc, top + h)],
              fill=WICKER, outline=BLACK)
    for i in range(1, 5):
        yy = top + h * i / 5
        inset = 40 * sc * i / 5
        d.line([(cx - w / 2 + inset, yy), (cx + w / 2 - inset, yy)], fill=WICKER_D, width=int(5 * sc))
    for i in range(1, 8):
        xx = cx - w / 2 + w * i / 8
        d.line([(xx, top), (cx + (xx - cx) * 0.8, top + h)], fill=WICKER_D, width=int(4 * sc))
    d.rounded_rectangle([cx - w / 2 - 14 * sc, top - 16 * sc, cx + w / 2 + 14 * sc, top + 10 * sc], radius=int(12 * sc),
                        fill=WICKER_D, outline=BLACK, width=3)
    # bow
    bx, by = cx + w / 2 - 50 * sc, top + 40 * sc
    d.polygon([(bx, by), (bx - 40 * sc, by - 25 * sc), (bx - 40 * sc, by + 25 * sc)], fill=RED, outline=BLACK)
    d.polygon([(bx, by), (bx + 40 * sc, by - 25 * sc), (bx + 40 * sc, by + 25 * sc)], fill=RED, outline=BLACK)
    d.ellipse([bx - 11 * sc, by - 11 * sc, bx + 11 * sc, by + 11 * sc], fill=RED, outline=BLACK)


def basket_handle(d, cx, cy, sc=1.0):
    w, h = 380 * sc, 200 * sc
    top = cy - h / 2
    d.arc([cx - w / 2 + 30 * sc, top - 260 * sc, cx + w / 2 - 30 * sc, top + 120 * sc], 180, 360, fill=WICKER_D,
          width=int(16 * sc))


def sock(d, x, y, sc=1.0, col=PINK, wet=0.0):
    c = tuple(int(col[i] * (1 - wet) + BLUE[i] * wet) for i in range(3))
    s = sc
    d.polygon([(x - 30 * s, y - 120 * s), (x + 30 * s, y - 120 * s), (x + 30 * s, y + 10 * s), (x + 90 * s, y + 20 * s),
               (x + 95 * s, y + 60 * s), (x - 30 * s, y + 60 * s)], fill=c, outline=BLACK)
    d.rectangle([x - 32 * s, y - 130 * s, x + 32 * s, y - 100 * s], fill=WHITE, outline=BLACK)
    for k in range(3):
        d.line([(x - 30 * s, y - 80 * s + k * 35 * s), (x + 30 * s, y - 80 * s + k * 35 * s)], fill=WHITE, width=int(5 * s))


def mug(d, x, y, sc=1.0, t=0.0):
    s = sc
    d.rounded_rectangle([x - 50 * s, y - 60 * s, x + 50 * s, y + 60 * s], radius=int(14 * s), fill=(250, 250, 250), outline=BLACK, width=3)
    d.arc([x + 30 * s, y - 35 * s, x + 85 * s, y + 25 * s], -90, 90, fill=(250, 250, 250), width=int(12 * s))
    d.rectangle([x - 40 * s, y - 55 * s, x + 40 * s, y - 40 * s], fill=(110, 60, 30))
    for k in range(2):
        xs = x - 15 * s + k * 30 * s
        pts = [(xs + 10 * s * math.sin(t * 4 + j * 0.8 + k), y - 70 * s - j * 18 * s) for j in range(5)]
        d.line(pts, fill=(200, 200, 220), width=int(5 * s))


def blanket_roll(d, x, y, sc=1.0, col=(180, 120, 255)):
    s = sc
    d.rounded_rectangle([x - 90 * s, y - 50 * s, x + 90 * s, y + 50 * s], radius=int(50 * s), fill=col, outline=BLACK, width=3)
    d.ellipse([x + 40 * s, y - 50 * s, x + 140 * s, y + 50 * s], fill=col, outline=BLACK, width=3)
    for r in (34, 20, 8):
        d.arc([x + 90 * s - r * s, y - r * s, x + 90 * s + r * s, y + r * s], 0, 300, fill=BLACK, width=3)
    for k in range(4):
        d.line([(x - 70 * s + k * 35 * s, y - 45 * s), (x - 70 * s + k * 35 * s, y + 45 * s)], fill=(150, 95, 225), width=int(4 * s))


def basket_scene(d, t, cx=540, cy=900, items=(0.0, 0.0, 0.0), sc=1.0):
    """Items drop into the basket one by one (the trend's item-by-item fill). items = drop times."""
    basket_handle(d, cx, cy, sc)
    top = cy - 100 * sc
    specs = [("blanket", -70), ("sock", 110), ("mug", 20)]
    for (name, dx), t0 in zip(specs, items):
        if t < t0:
            continue
        k = ease((t - t0) / 0.35)
        yy = top - 30 * sc - (1 - k) * 260
        if name == "blanket":
            blanket_roll(d, cx + dx * sc, yy, sc)
        elif name == "sock":
            sock(d, cx + dx * sc, yy - 20 * sc, 0.9 * sc)
        else:
            mug(d, cx + dx * sc, yy - 10 * sc, 0.95 * sc, t)
    basket(d, cx, cy, sc)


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


def heater_zero(d, x, y, k):
    """Big '0 W' badge with crossed flame."""
    r = 95 * (0.6 + 0.4 * k)
    d.ellipse([x - r, y - r, x + r, y + r], fill=PANEL, outline=RED, width=10)
    txt(d, (x, y), "0 W", int(64 * (0.6 + 0.4 * k)), WHITE, anchor="mm", sw=5)
    d.line([(x - r * 0.7, y + r * 0.7), (x + r * 0.7, y - r * 0.7)], fill=RED, width=12)


def body(d, cx, cy, sc=1.0, col=WHITE, glow=0.0):
    s = sc
    if glow > 0:
        for g in range(4, 0, -1):
            gc = tuple(int(BG[i] + (ORANGE[i] - BG[i]) * glow * 0.22 * (5 - g) / 4) for i in range(3))
            d.ellipse([cx - (90 + 30 * g) * s, cy - (300 + 30 * g) * s, cx + (90 + 30 * g) * s, cy + (160 + 30 * g) * s], fill=gc)
    lw = int(14 * s)
    d.ellipse([cx - 45 * s, cy - 300 * s, cx + 45 * s, cy - 210 * s], outline=col, width=lw)
    d.line([(cx, cy - 210 * s), (cx, cy)], fill=col, width=lw)
    for sg in (1, -1):
        d.line([(cx, cy - 170 * s), (cx + sg * 90 * s, cy - 60 * s)], fill=col, width=lw)
        d.line([(cx, cy), (cx + sg * 60 * s, cy + 150 * s)], fill=col, width=lw)


def heat_wave(d, x0, y0, ang, L, t, col=ORANGE, w=7, phase=0.0):
    pts = []
    for j in range(20):
        u = j / 19
        r = u * L
        off = 14 * math.sin(u * 10 - t * 9 + phase)
        pts.append((x0 + r * math.cos(ang) - off * math.sin(ang), y0 + r * math.sin(ang) + off * math.cos(ang)))
    d.line(pts, fill=col, width=w)


def bulb(d, x, y, b=1.0):
    if b > 0.2:
        for j in range(8):
            a = j * math.pi / 4
            d.line([(x + 80 * math.cos(a), y + 80 * math.sin(a)), (x + (80 + 40 * b) * math.cos(a), y + (80 + 40 * b) * math.sin(a))],
                   fill=YEL, width=6)
    g = int(80 + 175 * b)
    d.ellipse([x - 60, y - 60, x + 60, y + 60], fill=(g, int(g * 0.9), 70), outline=BLACK, width=4)
    d.rectangle([x - 30, y + 55, x + 30, y + 95], fill=(150, 150, 170), outline=BLACK, width=3)


# ---------------- s1: hook ----------------
def s1(t, T):
    im, d = base(T)
    brrr(d, t, y=300 if t < 2.0 else 330)
    basket_scene(d, t, cy=960, items=(-1.0, 0.35, 0.8), sc=1.15)
    if t > 1.6:
        k = ease((t - 1.6) / 0.3)
        heater_zero(d, 850, 720, k)
    # on-screen hook question from frame 0
    txt(d, (540, 1180), "Why is a blanket WARM?", 58, YEL, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s2: your body = ~100 W ----------------
def s2(t, T):
    im, d = base(T)
    L = S[2] - S[1]
    txt(d, (540, 345), "YOU = THE HEATER", 62, ORANGE, anchor="ma")
    glow = clamp(t / 0.8)
    body(d, 330, 900, 1.15, glow=glow)
    w = int(100 * clamp((t - 0.2) / 1.0))
    txt(d, (330, 1110), f"~{w} W", 76, YEL, anchor="ma", sw=7)
    if t > 1.5:
        k = ease((t - 1.5) / 0.3)
        txt(d, (580, 760), "=", int(110 * k) + 1, WHITE, anchor="mm", sw=6)
        bulb(d, 790, 760 + (1 - k) * 60, b=0.6 + 0.4 * abs(math.sin(t * 3)))
        txt(d, (790, 900), "100 W bulb", 44, WHITE, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s3: heat leaks into the air; wind makes it faster ----------------
def s3(t, T):
    im, d = base(T)
    L = S[3] - S[2]
    windy = t > 1.5
    txt(d, (540, 345), "HEAT LEAKS OUT", 62, ORANGE, anchor="ma")
    body(d, 540, 960, 1.0, glow=0.7)
    n = 8
    for i in range(n):
        a = -math.pi / 2 + (i - (n - 1) / 2) * 0.42
        Lw = 170 + (110 if windy else 0)
        x0, y0 = 540 + 120 * math.cos(a), 860 + 200 * math.sin(a) * 0.9
        heat_wave(d, x0, y0, a + (0.35 if windy else 0), Lw, t, col=RED if windy else ORANGE, w=8 if windy else 6, phase=i)
    if windy:
        k = ease((t - 1.5) / 0.3)
        for j in range(4):
            yy = 560 + j * 150
            xs = -200 + ((t - 1.5) * 900 + j * 230) % 1300
            d.line([(xs, yy), (xs + 220, yy)], fill=CYAN, width=8)
            d.arc([xs + 170, yy - 50, xs + 270, yy + 2], 0, 200, fill=CYAN, width=8)
        txt(d, (540, 1180), "WIND = FASTER", int(64 * (0.6 + 0.4 * k)), CYAN, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s4: fibers trap pockets of still air ----------------
def s4(t, T):
    im, d = base(T)
    L = S[4] - S[3]
    txt(d, (540, 345), "ZOOM INTO THE BLANKET", 54, (180, 120, 255), anchor="ma")
    # magnifier circle
    cx, cy, r = 540, 790, 300
    k = ease(t / 0.4)
    rr = r * (0.3 + 0.7 * k)
    d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(24, 18, 44), outline=WHITE, width=10)
    rng = random.Random(7)
    # fibers (wavy lines) appear first
    fib_n = int(14 * clamp((t - 0.2) / 0.8))
    for f in range(fib_n):
        y0 = cy - rr + 40 + f * (2 * rr - 80) / 13
        pts = []
        for j in range(24):
            x = cx - rr + 30 + j * (2 * rr - 60) / 23
            y = y0 + 22 * math.sin(j * 0.9 + f * 1.3)
            if (x - cx) ** 2 + (y - cy) ** 2 < (rr - 14) ** 2:
                pts.append((x, y))
        if len(pts) > 1:
            d.line(pts, fill=(180, 120, 255), width=7)
    # trapped air pockets: molecules jiggle in place (can't flow)
    if t > 1.2:
        kk = ease((t - 1.2) / 0.4)
        for p in range(26):
            px = cx + (rng.random() - 0.5) * 1.6 * rr
            py = cy + (rng.random() - 0.5) * 1.6 * rr
            if (px - cx) ** 2 + (py - cy) ** 2 > (rr - 40) ** 2:
                continue
            jx, jy = 6 * math.sin(t * 25 + p), 6 * math.cos(t * 23 + p * 1.7)
            rad = 12 * kk
            d.ellipse([px + jx - rad, py + jy - rad, px + jx + rad, py + jy + rad], fill=CYAN, outline=BLACK, width=2)
    if t > 2.3:
        k3 = ease((t - 2.3) / 0.3)
        txt(d, (540, 1125), "STILL AIR: STUCK", int(60 * (0.6 + 0.4 * k3)), CYAN, anchor="ma", sw=7)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s5: conductivity bars: air vs water ----------------
def s5(t, T):
    im, d = base(T)
    L = S[5] - S[4]
    txt(d, (540, 345), "HOW WELL IT CARRIES HEAT", 50, YEL, anchor="ma")
    # air bar
    x0 = 130
    txt(d, (x0, 520), "still air", 50, CYAN, anchor="la", sw=5)
    ka = ease(t / 0.4)
    d.rounded_rectangle([x0, 590, x0 + 34 * ka + 4, 660], radius=10, fill=CYAN, outline=BLACK, width=3)
    txt(d, (x0 + 70, 595), "1x", 50, CYAN, anchor="la", sw=5)
    if t > 1.4:
        kw = ease((t - 1.4) / 1.0)
        txt(d, (x0, 760), "water", 50, BLUE, anchor="la", sw=5)
        d.rounded_rectangle([x0, 830, x0 + 4 + 780 * kw, 900], radius=10, fill=BLUE, outline=BLACK, width=3)
        if kw > 0.6:
            txt(d, (540, 950), "~20x MORE", 80, BLUE, anchor="ma", sw=7)
    if t > 0.6 and t < 1.4:
        txt(d, (540, 760), "barely moves heat", 50, WHITE, anchor="ma", sw=5)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s6: wet socks ----------------
def s6(t, T):
    im, d = base(T)
    L = S[6] - S[5]
    wet = clamp((t - 0.9) / 1.0)
    txt(d, (540, 345), "DRY" if wet < 0.5 else "WET", 72, PINK if wet < 0.5 else BLUE, anchor="ma", sw=7)
    sock(d, 330, 880, 2.2, wet=wet)
    # zoomed pocket view on the right
    px, py, pr = 800, 760, 160
    d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=(24, 18, 44), outline=WHITE, width=6)
    rng = random.Random(3)
    for p in range(9):
        cx_ = px + (rng.random() - 0.5) * 1.4 * pr
        cy_ = py + (rng.random() - 0.5) * 1.4 * pr
        col = tuple(int(CYAN[i] * (1 - wet) + BLUE[i] * wet) for i in range(3))
        r = 22
        d.ellipse([cx_ - r, cy_ - r, cx_ + r, cy_ + r], fill=col, outline=BLACK, width=2)
    txt(d, (px, py + pr + 14), "air" if wet < 0.5 else "water", 44, CYAN if wet < 0.5 else BLUE, anchor="ma", sw=5)
    # drops falling
    if 0.6 < t < 2.2:
        for j in range(6):
            dx = 230 + j * 40
            dy = 560 + ((t - 0.6) * 700 + j * 90) % 400
            d.ellipse([dx - 10, dy - 14, dx + 10, dy + 14], fill=BLUE, outline=BLACK, width=2)
    if wet > 0.6:
        for i in range(5):
            a = -0.6 + i * 0.3
            heat_wave(d, 250, 760 + i * 70, math.pi + a, 170, t, col=RED, w=7, phase=i)
        txt(d, (800, 1110), "FREEZING", 66, BLUE, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s7: trapped air -> loop back to s1 ----------------
def s7(t, T):
    im, d = base(T)
    L = TOTAL - S[6]
    brrr(d, t, y=330)
    basket_scene(d, t, cy=960, items=(-1, -1, -1), sc=1.15)
    if t < L - 0.8:
        k = ease(t / 0.35)
        # cloud of trapped air bubbles around the basket
        for p in range(14):
            a = p * 2 * math.pi / 14 + t * 0.8
            bx, by = 540 + 330 * math.cos(a), 900 + 260 * math.sin(a)
            rr = 16 * k
            d.ellipse([bx - rr, by - rr, bx + rr, by + rr], fill=CYAN, outline=BLACK, width=2)
        if t > 1.2:
            k2 = ease((t - 1.2) / 0.3)
            txt(d, (540, 1180), "TRAPPED AIR", int(70 * (0.6 + 0.4 * k2)), CYAN, anchor="ma", sw=7)
    else:
        # back to the hook frame for the loop
        txt(d, (540, 1180), "Why is a blanket WARM?", 58, YEL, anchor="ma", sw=7)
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
