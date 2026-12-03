# Episode 2026-12-03: "Go, Go, Go" impatience trend -> crowd clogging at doors (arches, faster-is-slower)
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
GREY = (120, 128, 160)
WALL = (150, 160, 195)
SAND = (230, 190, 110)

CAPS = [
    "*GO,* *GO,* *GO,* *GO!* Everyone rushes the same door... that's *why* *you're* *stuck.*",
    "A crowd in a narrow gap acts like *sand* *in* *a* *funnel.*",
    "Too many push at once and they form an *arch* across the opening.",
    "The arch braces on the walls like a *stone* *bridge.* Flow *stops.*",
    "Push harder = more *friction* = the jam *lasts* *longer.*",
    "The *faster-is-slower* effect: grains, sheep *and* *people.*",
    "An *obstacle* before the exit made grain clogs *far* *rarer.*",
    "Calm, steady flow beats *shoving.*",
    "Next time you yell *go,* *go,* *go...* try going *slower.*",
    "Follow for the science behind the *next* *trend.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[2]), ("s3", S[2], S[4]), ("s4", S[4], S[5]),
          ("s5", S[5], S[6]), ("s6", S[6], S[7]), ("s7", S[7], S[9]), ("s8", S[9], TOTAL)]


def cur_caption(im, T):
    if T < S[0] - 0.1:
        return
    i = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    caption(im, CAPS[i], S[i] - 0.1, T, y=1380, size=58)


def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)


HEAD_COLS = [PINK, CYAN, ORANGE, GREEN, (180, 120, 255), (255, 120, 90), (100, 170, 255)]
RAD = 32


def head(d, x, y, col, r=RAD, face=-math.pi / 2, hl=False):
    d.ellipse([x - r - 4, y - r - 4, x + r + 4, y + r + 4], fill=YEL if hl else (10, 12, 22))
    d.ellipse([x - r, y - r, x + r, y + r], fill=col)
    # little "nose" to show facing direction
    nx, ny = x + 0.62 * r * math.cos(face), y + 0.62 * r * math.sin(face)
    d.ellipse([nx - 6, ny - 6, nx + 6, ny + 6], fill=(250, 250, 255))


# ---------- door geometry (top-down) ----------
WALLY = 640
DOOR_HALF = 92          # half width of the opening
DC = (540, WALLY)


def walls(d, y=WALLY, half=DOOR_HALF):
    d.rectangle([40, y - 18, 540 - half, y + 18], fill=WALL)
    d.rectangle([540 + half, y - 18, W - 40, y + 18], fill=WALL)
    txt(d, (540, y - 70), "EXIT", 40, GREEN, anchor="ma", sw=4)


def crowd_points(seed=4, n=30, y0=WALLY + 60, y1=1270, mind=84):
    rr = random.Random(seed)
    pts = []
    tries = 0
    while len(pts) < n and tries < 20000:
        tries += 1
        x, y = rr.uniform(90, 990), rr.uniform(y0, y1)
        if all((x - a) ** 2 + (y - b) ** 2 > mind ** 2 for a, b, _ in pts):
            pts.append((x, y, rr.choice(HEAD_COLS)))
    return pts


CROWD = crowd_points()

# arch: discs on a semicircle below the opening, ends bracing against the walls
ARCH_R = 128
ARCH_N = 7
ARCH = []
for i in range(ARCH_N):
    a = math.pi * i / (ARCH_N - 1)       # 0..pi
    ARCH.append((540 + ARCH_R * math.cos(a), WALLY + 24 + ARCH_R * math.sin(a) * 0.95))


def draw_go(d, t, x, y, size=120, seed=0):
    """Shaking 'GO!' burst - the trend's signature shout."""
    rr = random.Random(int(t * 20) + seed)
    jx, jy = rr.uniform(-8, 8), rr.uniform(-8, 8)
    txt(d, (x + jx, y + jy), "GO!", size, YEL, anchor="mm", sw=9)


def hand(d, x, y, t, s=1.0, ph=0.0):
    """Big waving 'hurry up' hand, like the trend's frantic hand motions."""
    ang = math.sin(t * 16 + ph) * 0.5
    ca, sa = math.cos(ang), math.sin(ang)
    def rot(px, py):
        return (x + (px * ca - py * sa) * s, y + (px * sa + py * ca) * s)
    palm = [rot(-38, -10), rot(38, -10), rot(34, 46), rot(-34, 46)]
    d.polygon(palm, fill=(255, 205, 160), outline=BLACK)
    for k, fx in enumerate((-28, -10, 8, 26)):
        L = 62 if k in (1, 2) else 52
        d.line([rot(fx, -6), rot(fx, -6 - L)], fill=BLACK, width=int(22 * s))
        d.line([rot(fx, -6), rot(fx, -6 - L)], fill=(255, 205, 160), width=int(16 * s))
    d.line([rot(-36, 30), rot(-66, -4)], fill=BLACK, width=int(22 * s))
    d.line([rot(-36, 30), rot(-66, -4)], fill=(255, 205, 160), width=int(16 * s))


# ---------- s1: hook, GO GO GO, crowd rushing the door ----------
def s1(t, T):
    im, d = R.base()
    walls(d)
    k = ease(t / 3.0)
    for i, (x, y, c) in enumerate(CROWD):
        sc = 1 - 0.17 * k
        px = DC[0] + (x - DC[0]) * sc + 4 * math.sin(t * 9 + i)
        py = DC[1] + 70 + (y - DC[1] - 70) * sc + 3 * math.cos(t * 11 + i)
        head(d, px, py, c, face=math.atan2(DC[1] - py, DC[0] - px))
    # GO! GO! GO! GO! bursts during the shout (~0.15-1.9 s)
    pos = [(250, 420), (800, 470), (330, 560), (760, 380)]
    for j, (gx, gy) in enumerate(pos):
        tj = 0.15 + 0.42 * j
        if tj < t < 3.0:
            pop = min(1.0, (t - tj) / 0.12)
            draw_go(d, t, gx, gy, size=int(110 * (0.6 + 0.4 * pop)), seed=j)
    if t > 0.15:
        hand(d, 120, 1180, t, 1.0)
        hand(d, 960, 1150, t, 1.0, ph=1.7)
    if t > 3.2:
        # jam marker at the door
        txt(d, (540, 470), "STUCK", 84, PINK, anchor="mm", sw=8)
    cur_caption(im, T)
    return R.fade(im, t, 99, fin=0.12)


# ---------- s2: crowd ~ sand in a funnel ----------
GRAINS = []
_rr = random.Random(2)
for _ in range(170):
    GRAINS.append((_rr.uniform(-1, 1), _rr.uniform(0, 1), _rr.random()))


def funnel(d, cx, top, w, h, outlet, t, flow=1.0, seed=0):
    # V-shaped hopper (side view)
    L = [(cx - w / 2, top), (cx - outlet / 2, top + h)]
    Rr = [(cx + w / 2, top), (cx + outlet / 2, top + h)]
    # grains fill: rows inside V
    rr = random.Random(seed)
    for gy in range(int(top + 60), int(top + h - 6), 18):
        u = (gy - top) / h
        half = (w / 2) * (1 - u) + (outlet / 2) * u - 12
        n = int(2 * half / 18)
        for i in range(n):
            gx = cx - half + 9 + i * 18 + (gy // 18 % 2) * 6
            jitter = rr.uniform(-2, 2)
            d.ellipse([gx - 8, gy - 8 + jitter, gx + 8, gy + 8 + jitter], fill=SAND)
    d.line(L, fill=WALL, width=12)
    d.line(Rr, fill=WALL, width=12)
    # falling stream
    if flow > 0:
        for i in range(14):
            fy = top + h + ((t * 380 + i * 34) % 300)
            fx = cx + rr.uniform(-outlet / 3, outlet / 3)
            d.ellipse([fx - 8, fy - 8, fx + 8, fy + 8], fill=SAND)


def s2(t, T):
    im, d = R.base()
    txt(d, (540, 360), "SAME PHYSICS", 60, CYAN, anchor="ma")
    # left: crowd (top-down) narrowing to a gap
    d.rectangle([60, 520, 470, 1230], outline=GREY, width=3)
    d.line([(60, 560), (220, 560)], fill=WALL, width=14)
    d.line([(310, 560), (470, 560)], fill=WALL, width=14)
    rr = random.Random(8)
    k = ease(t / 2.0)
    for i in range(16):
        x = rr.uniform(100, 430); y = rr.uniform(640, 1180)
        x = 265 + (x - 265) * (1 - 0.25 * k)
        y = 600 + (y - 600) * (1 - 0.25 * k)
        head(d, x, y, rr.choice(HEAD_COLS), r=24)
    txt(d, (265, 1250), "CROWD", 46, WHITE, anchor="ma")
    # right: funnel of sand
    if t > 0.8:
        funnel(d, 800, 560, 400, 420, 80, t, seed=3)
        txt(d, (800, 1250), "SAND", 46, SAND, anchor="ma")
    if t > 1.5:
        txt(d, (540, 450), "=", 90, YEL, anchor="ma", sw=6)
    cur_caption(im, T)
    return im


# ---------- s3: the arch forms and braces on the walls ----------
def arch_scene(d, t, form_k, hl):
    walls(d)
    # crowd behind the arch
    rr = random.Random(21)
    behind = []
    for (x, y, c) in CROWD:
        if y > WALLY + 300:
            behind.append((x, y, c))
    for i, (x, y, c) in enumerate(behind):
        py = y - 110 * form_k
        head(d, x + 3 * math.sin(t * 8 + i), py, c)
    # arch discs fly in from below
    for i, (ax, ay) in enumerate(ARCH):
        sx, sy = ax + (i - 3) * 30, ay + 260
        x = sx + (ax - sx) * form_k
        y = sy + (ay - sy) * form_k
        head(d, x, y, HEAD_COLS[i % len(HEAD_COLS)], face=-math.pi / 2, hl=hl)
    return


def force_chain(d, w=8, col=YEL):
    for i in range(len(ARCH) - 1):
        d.line([ARCH[i], ARCH[i + 1]], fill=col, width=w)


def stone_bridge(d, cx, cy, r, k):
    n = 9
    for i in range(n):
        a0 = math.pi + math.pi * i / n
        a1 = math.pi + math.pi * (i + 1) / n
        if i / n > k:
            break
        pts = [(cx + r * math.cos(a0), cy + r * math.sin(a0)), (cx + r * math.cos(a1), cy + r * math.sin(a1)),
               (cx + (r + 50) * math.cos(a1), cy + (r + 50) * math.sin(a1)), (cx + (r + 50) * math.cos(a0), cy + (r + 50) * math.sin(a0))]
        d.polygon(pts, fill=(170, 160, 150), outline=BLACK)
    d.rectangle([cx - r - 80, cy, cx - r + 10, cy + 30], fill=(130, 122, 115))
    d.rectangle([cx + r - 10, cy, cx + r + 80, cy + 30], fill=(130, 122, 115))


def s3(t, T):
    im, d = R.base()
    L3 = S[3] - S[2]
    form_k = ease((t - 0.9) / 1.6)
    hl = t > 2.6
    arch_scene(d, t, form_k, hl)
    if hl:
        force_chain(d)
        # redraw arch heads over the chain
        for i, (ax, ay) in enumerate(ARCH):
            head(d, ax, ay, HEAD_COLS[i % len(HEAD_COLS)], hl=True)
        txt(d, (880, 430), "ARCH", 90, YEL, anchor="ma", sw=8)
    if t > L3:
        # thrust into the walls at both ends
        u = t - L3
        g = ease(u / 0.5)
        (lx, ly), (rx, ry) = ARCH[-1], ARCH[0]
        arrow(d, (lx + 10, ly + 10), (lx - 90 * g, ly - 40 * g), PINK, w=12, head=34)
        arrow(d, (rx - 10, ry + 10), (rx + 90 * g, ry - 40 * g), PINK, w=12, head=34)
        if u > 0.6:
            txt(d, (220, 700), "pushes", 40, PINK, anchor="ma")
            txt(d, (220, 745), "on wall", 40, PINK, anchor="ma")
            txt(d, (860, 700), "pushes", 40, PINK, anchor="ma")
            txt(d, (860, 745), "on wall", 40, PINK, anchor="ma")
        if u > 1.0:
            stone_bridge(d, 540, 520, 120, ease((u - 1.0) / 1.2))
        if u > 3.0:
            kk = ease((u - 3.0) / 0.3)
            txt(d, (175, 450), "FLOW = 0", int(62 * (0.7 + 0.3 * kk)), PINK, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------- s4: push harder -> more friction -> longer jams ----------
def s4(t, T):
    im, d = R.base()
    arch_scene(d, t, 1.0, True)
    force_chain(d, w=8 + int(8 * ease(t / 3.0)), col=YEL)
    for i, (ax, ay) in enumerate(ARCH):
        head(d, ax, ay, HEAD_COLS[i % len(HEAD_COLS)], hl=True)
    p = ease(t / 2.5)
    # push arrows from the crowd behind
    for x in (300, 540, 780):
        L = 60 + 110 * p
        arrow(d, (x, 1210), (x, 1210 - L), PINK, w=12 + int(6 * p), head=36)
    txt(d, (540, 1225), "PUSH HARDER", 50, PINK, anchor="ma")
    # friction sparks at contacts
    if t > 1.2:
        rr = random.Random(int(t * 12))
        for i in range(len(ARCH) - 1):
            mx = (ARCH[i][0] + ARCH[i + 1][0]) / 2
            my = (ARCH[i][1] + ARCH[i + 1][1]) / 2
            for _ in range(3):
                a = rr.uniform(0, 2 * math.pi); L = rr.uniform(12, 26)
                d.line([(mx, my), (mx + L * math.cos(a), my + L * math.sin(a))], fill=ORANGE, width=4)
        d.rounded_rectangle([370, 880, 710, 950], radius=20, fill=(10, 12, 22))
        txt(d, (540, 890), "more friction", 46, ORANGE, anchor="ma")
    # jam timer bar above the door
    if t > 2.2:
        k = ease((t - 2.2) / 2.6)
        txt(d, (120, 360), "JAM TIME", 44, WHITE)
        d.rounded_rectangle([120, 425, 960, 475], radius=24, outline=WHITE, width=4)
        d.rounded_rectangle([124, 429, 124 + 832 * (0.15 + 0.85 * k), 471], radius=22, fill=PINK)
    cur_caption(im, T)
    return im


# ---------- s5: faster-is-slower ----------
def sheep(d, cx, cy, s=1.0):
    for (dx, dy) in [(-30, 0), (0, -14), (30, 0), (-15, 16), (15, 16), (0, 4)]:
        d.ellipse([cx + dx * s - 30 * s, cy + dy * s - 26 * s, cx + dx * s + 30 * s, cy + dy * s + 26 * s], fill=(240, 240, 245))
    d.ellipse([cx + 48 * s, cy - 30 * s, cx + 84 * s, cy + 6 * s], fill=(60, 60, 70))
    for lx in (-30, -8, 14, 34):
        d.rectangle([cx + lx * s, cy + 30 * s, cx + (lx + 8) * s, cy + 62 * s], fill=(60, 60, 70))


def person(d, cx, cy, s=1.0):
    d.ellipse([cx - 24 * s, cy - 70 * s, cx + 24 * s, cy - 22 * s], fill=CYAN)
    d.rounded_rectangle([cx - 30 * s, cy - 16 * s, cx + 30 * s, cy + 60 * s], radius=int(18 * s), fill=CYAN)


def grains_icon(d, cx, cy):
    rr = random.Random(5)
    for _ in range(18):
        x, y = cx + rr.uniform(-55, 55), cy + rr.uniform(-40, 50)
        d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=SAND, outline=BLACK)


def s5(t, T):
    im, d = R.base()
    k = ease(t / 0.5)
    txt(d, (540, 350), "FASTER IS SLOWER", int(80 * (0.7 + 0.3 * k)), YEL, anchor="ma", sw=8)
    Lsec = S[6] - S[5]
    # icons appear on "grains", "sheep", "people"
    marks = [Lsec * 0.52, Lsec * 0.68, Lsec * 0.84]
    xs = [220, 540, 860]
    for j, m in enumerate(marks):
        if t > m:
            if j == 0:
                grains_icon(d, xs[0], 540)
                txt(d, (xs[0], 630), "grains", 40, SAND, anchor="ma")
            elif j == 1:
                sheep(d, xs[1] - 20, 530, 1.0)
                txt(d, (xs[1], 630), "sheep", 40, WHITE, anchor="ma")
            else:
                person(d, xs[2], 545, 1.0)
                txt(d, (xs[2], 630), "people", 40, CYAN, anchor="ma")
    # graph: pushing (x) vs flow through the door (y)
    gx0, gy0, gx1, gy1 = 180, 1230, 900, 760
    d.line([(gx0, gy0), (gx1, gy0)], fill=WHITE, width=5)
    d.line([(gx0, gy0), (gx0, gy1)], fill=WHITE, width=5)
    arrow(d, (gx0, gy0), (gx1 + 20, gy0), WHITE, w=5, head=22)
    arrow(d, (gx0, gy0), (gx0, gy1 - 20), WHITE, w=5, head=22)
    txt(d, (gx1 - 10, gy0 + 12), "pushing", 36, WHITE, anchor="ra", sw=4)
    txt(d, (gx0 + 20, gy1 - 30), "flow out", 36, WHITE, anchor="la", sw=4)
    kk = clamp((t - 0.6) / 2.5)
    pts = []
    N = 60
    for i in range(int(N * kk) + 1):
        u = i / N
        f = math.exp(-((u - 0.33) / 0.33) ** 2) * (1 - 0.35 * u)
        pts.append((gx0 + 20 + u * (gx1 - gx0 - 40), gy0 - 20 - f * (gy0 - gy1 - 80)))
    if len(pts) > 1:
        d.line(pts, fill=GREEN, width=9, joint="curve")
    if kk > 0.95:
        txt(d, (gx0 + 0.33 * (gx1 - gx0), gy1 + 10), "calm", 36, GREEN, anchor="ma", sw=4)
        txt(d, (gx1 - 90, gy0 - 170), "shoving", 36, PINK, anchor="ma", sw=4)
    cur_caption(im, T)
    return im


# ---------- s6: obstacle in front of the exit ----------
def silo(d, cx, t, clog, obstacle):
    top, bot, w, out = 480, 1100, 360, 70
    # container walls with flat bottom and outlet
    d.line([(cx - w / 2, top), (cx - w / 2, bot)], fill=WALL, width=12)
    d.line([(cx + w / 2, top), (cx + w / 2, bot)], fill=WALL, width=12)
    d.line([(cx - w / 2, bot), (cx - out / 2, bot)], fill=WALL, width=12)
    d.line([(cx + out / 2, bot), (cx + w / 2, bot)], fill=WALL, width=12)
    level = top + 120 + (60 * t if not clog else 60 * min(t, 1.2))
    rr = random.Random(int(cx))
    for gy in range(int(level), bot - 10, 20):
        for gx in range(int(cx - w / 2 + 16), int(cx + w / 2 - 10), 20):
            if obstacle and (gx - cx) ** 2 + (gy - (bot - 110)) ** 2 < 46 ** 2:
                continue
            j = rr.uniform(-2, 2) + (0 if clog and t > 1.2 else 3 * math.sin(t * 10 + gx))
            d.ellipse([gx - 9 + j, gy - 9, gx + 9 + j, gy + 9], fill=SAND)
    if obstacle:
        d.ellipse([cx - 38, bot - 148, cx + 38, bot - 72], fill=CYAN, outline=BLACK, width=3)
    flowing = (not clog) or t < 1.2
    if flowing:
        for i in range(10):
            fy = bot + 10 + ((t * 360 + i * 26) % 110)
            fx = cx + rr.uniform(-out / 3, out / 3)
            d.ellipse([fx - 9, fy - 9, fx + 9, fy + 9], fill=SAND)
    else:
        # arch over the outlet
        for i in range(5):
            a = math.pi + math.pi * i / 4
            x = cx + 46 * math.cos(a); y = bot - 6 + 40 * math.sin(a)
            d.ellipse([x - 11, y - 11, x + 11, y + 11], fill=YEL, outline=BLACK)


def s6(t, T):
    im, d = R.base()
    txt(d, (540, 345), "GRAIN EXPERIMENT", 56, CYAN, anchor="ma")
    silo(d, 290, t, clog=True, obstacle=False)
    if t > 1.6:
        silo(d, 790, t - 1.6, clog=False, obstacle=True)
    else:
        silo(d, 790, 0, clog=False, obstacle=True)
    txt(d, (290, 1170), "no obstacle", 40, WHITE, anchor="ma")
    txt(d, (790, 1170), "obstacle", 40, CYAN, anchor="ma")
    if t > 1.8:
        txt(d, (290, 1230), "CLOGS", 52, PINK, anchor="ma", sw=6)
    if t > 3.0:
        txt(d, (790, 1230), "KEEPS FLOWING", 46, GREEN, anchor="ma", sw=6)
    if t > 4.6:
        d.text((790, 1290), "less pressure at the exit", font=font(30, False), fill=(190, 195, 220), anchor="ma")
    cur_caption(im, T)
    return im


# ---------- s7: calm single-file flow, then the punchline ----------
def s7(t, T):
    im, d = R.base()
    walls(d)
    # people pass one by one through the door at a steady pace
    spacing = 1.0
    L8 = S[8] - S[7]
    for i in range(14):
        if t > L8 + 0.5:
            break
        ph = t - i * spacing * 0.55
        y = 1260 - 210 * ph
        if y < 330 or y > 1290:
            continue
        x = 540 + (60 if i % 2 else -60) * clamp((y - WALLY - 120) / 400)
        if y < WALLY + 40:
            x = 540 + (i % 3 - 1) * 70 * clamp((WALLY - y) / 200)
        head(d, x, y, HEAD_COLS[i % len(HEAD_COLS)])
    L8 = S[8] - S[7]
    if t < L8:
        if t > 0.6:
            txt(d, (230, 1000), "steady", 48, GREEN, anchor="ma")
            txt(d, (850, 1000), "no arch", 48, GREEN, anchor="ma")
    else:
        u = t - L8
        # signature again: GO, GO, GO bursts on the line "go, go, go"
        for j in range(3):
            tj = 0.85 + 0.3 * j
            if u > tj:
                draw_go(d, t, 230 + 300 * j, 900, size=100, seed=j + 5)
        if u > 2.0:
            for j in range(3):
                x = 230 + 300 * j
                d.line([(x - 90, 880), (x + 90, 920)], fill=PINK, width=12)
        if u > 2.3:
            kk = ease((u - 2.3) / 0.4)
            txt(d, (540, 1060), "go slower", int(96 * (0.6 + 0.4 * kk)), YEL, anchor="ma", sw=8)
    cur_caption(im, T)
    return im


# ---------- s8: follow ----------
def s8(t, T):
    im, d = R.base()
    rr = random.Random(11)
    for i in range(70):
        x = rr.uniform(0, W); y = (rr.uniform(-H, H) + 120 * t) % H
        R.draw_confetto(d, x + 30 * math.sin(t * 3 + i), y, t * 6 + i, rr.choice(R.CONF_COLS), 14)
    walls(d, y=640)
    head(d, 540, 560 - 40 * ease(t / 1.0), PINK)
    f = font(84); s = "FOLLOW"; tw = d.textlength(s, font=f)
    d.text(((W - tw) / 2, 760), s, font=f, fill=YEL, stroke_width=8, stroke_fill=BLACK)
    caption(im, CAPS[9], 0.1, t, y=930, size=64)
    return R.fade(im, t, SCENES[-1][2] - SCENES[-1][1], fout=0.5)


FN = dict(s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s6=s6, s7=s7, s8=s8)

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
