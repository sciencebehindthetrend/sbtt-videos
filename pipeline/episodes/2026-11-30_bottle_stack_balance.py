# Episode: "Kung Fu Fighting" bottle stack — center of mass, base of support, why tall stacks topple
import os, sys, math, json, random
sys.path.insert(0, "/home/claude/sbtt-videos/pipeline")
import sbtt_style as R
from PIL import Image, ImageDraw

W, H, FPS = R.W, R.H, R.FPS
WHITE, YEL, PINK, CYAN, ORANGE, GREEN, BG = R.WHITE, R.YEL, R.PINK, R.CYAN, R.ORANGE, R.GREEN, R.BG
font, ease, clamp, arrow, caption = R.font, R.ease, R.clamp, R.arrow, R.caption
TM = json.load(open("timing.json"))
S = [l["start"] for l in TM["lines"]]
TOTAL = TM["total"]
RED = (255, 80, 70)
GREY = (150, 160, 190)
PLASTIC = (150, 200, 235)
WATER = (60, 140, 230)
CAPC = (40, 110, 220)
TABLE = (120, 80, 50)

CAPS = [
    "Everybody's *kung* *fu* stacking *bottles.* Why does it stand... until it *doesn't?*",
    "All the weight acts like it's at *one* *point:* the *center* *of* *mass.*",
    "It stays up while that point is *above* what it *stands* *on.*",
    "Past the *edge?* Its weight *twists* it *over.*",
    "At *every* *joint:* everything above must stay *over* the bottle below.",
    "More bottles = *higher* center of mass. A *smaller* *tilt* tips it.",
    "Errors *add* *up.* One sloppy bottle *shifts* *everything* above.",
    "Every bottle makes it *scarier:* the *margin* for error *shrinks.*",
    "*Center* every bottle. Keep the *kicks* away from the *table.*",
    "Follow for the science behind the *next* *trend.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[4]), ("s3", S[4], S[5]), ("s4", S[5], S[6]),
          ("s5", S[6], S[8]), ("s6", S[8], TOTAL)]

def cur_caption(im, T):
    i = max(j for j in range(len(S)) if S[j] - 0.1 <= T) if T >= S[0] - 0.1 else None
    if i is not None:
        caption(im, CAPS[i], S[i] - 0.1, T, y=1380, size=60)

def lbl(d, xy, s, col, size=46):
    d.text(xy, s, font=font(size), fill=col, stroke_width=5, stroke_fill=(0, 0, 0))

def ctext(d, y, s, col, size=56):
    tw = d.textlength(s, font=font(size))
    lbl(d, ((W - tw) / 2, y), s, col, size)

# ---------- bottle geometry (local coords: origin = centre of base, y up) ----------
def bottle_parts(w, h):
    bh = h * 0.78          # body height
    nw = w * 0.42          # neck/cap width
    nh = h * 0.12
    ch = h * 0.10
    body = [(-w / 2, 0), (w / 2, 0), (w / 2, bh), (-w / 2, bh)]
    shoulder = [(-w / 2, bh), (w / 2, bh), (nw / 2, bh + nh * 0.6), (-nw / 2, bh + nh * 0.6)]
    neck = [(-nw / 2, bh + nh * 0.6), (nw / 2, bh + nh * 0.6), (nw / 2, bh + nh), (-nw / 2, bh + nh)]
    cap = [(-nw / 2, bh + nh), (nw / 2, bh + nh), (nw / 2, h), (-nw / 2, h)]
    water = [(-w / 2 + 6, 6), (w / 2 - 6, 6), (w / 2 - 6, bh * 0.85), (-w / 2 + 6, bh * 0.85)]
    label = [(-w / 2, bh * 0.35), (w / 2, bh * 0.35), (w / 2, bh * 0.55), (-w / 2, bh * 0.55)]
    return body, shoulder, neck, cap, water, label

class Frame:
    """2D rigid transform: local (x,y-up) -> screen."""
    def __init__(self, ox, oy, ang=0.0):
        self.ox, self.oy, self.ang = ox, oy, ang
    def p(self, x, y):
        c, s = math.cos(self.ang), math.sin(self.ang)
        # positive ang = clockwise tilt on screen (tips to the right)
        X = x * c + y * s
        Y = -x * s + y * c
        return (self.ox + X, self.oy - Y)

def draw_bottle(d, fr, dx, dy, w, h, outline=(0, 0, 0)):
    body, shoulder, neck, cap, water, label = bottle_parts(w, h)
    T = lambda poly: [fr.p(x + dx, y + dy) for x, y in poly]
    d.polygon(T(body), fill=PLASTIC, outline=outline)
    d.polygon(T(shoulder), fill=PLASTIC, outline=outline)
    d.polygon(T(neck), fill=PLASTIC, outline=outline)
    d.polygon(T(water), fill=WATER)
    d.polygon(T(label), fill=WHITE)
    d.polygon(T(cap), fill=CAPC, outline=outline)

def com_dot(d, xy, col=YEL, r=16):
    x, y = xy
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=(0, 0, 0), width=4)
    d.line([(x - r, y), (x + r, y)], fill=(0, 0, 0), width=3)
    d.line([(x, y - r), (x, y + r)], fill=(0, 0, 0), width=3)

def dashed_v(d, x, y0, y1, col, w=5, seg=18):
    y = y0
    while y < y1:
        d.line([(x, y), (x, min(y1, y + seg))], fill=col, width=w)
        y += seg * 2

def table(d, x0, x1, y):
    d.rectangle([x0, y, x1, y + 26], fill=TABLE, outline=(0, 0, 0), width=3)
    d.rectangle([x0 + 30, y + 26, x0 + 54, y + 200], fill=(90, 60, 38))
    d.rectangle([x1 - 54, y + 26, x1 - 30, y + 200], fill=(90, 60, 38))

def stick(d, x, y, pose=0.0, col=WHITE):
    # simple stick figure, pose 0..1 = kung fu kick
    d.ellipse([x - 24, y - 230, x + 24, y - 182], fill=col)
    d.line([(x, y - 182), (x, y - 90)], fill=col, width=10)
    d.line([(x, y - 90), (x - 30, y)], fill=col, width=10)
    k = math.radians(-10 - 70 * pose)
    d.line([(x, y - 90), (x + 95 * math.cos(k), y - 90 - 95 * math.sin(k) * -1 * -1 + 0)], fill=col, width=10) if False else None
    kx, ky = x + 90 * math.sin(math.radians(20 + 70 * pose)), y - 90 + 90 * math.cos(math.radians(20 + 70 * pose))
    d.line([(x, y - 90), (kx, ky)], fill=col, width=10)
    d.line([(x, y - 160), (x - 70, y - 160 - 40 * pose)], fill=col, width=10)
    d.line([(x, y - 160), (x + 60, y - 200 + 10 * pose)], fill=col, width=10)

# ---------- s1: hook — tag-team stacking, then topple ----------
def s1(t, T):
    im, d = R.base()
    ty = 1130
    table(d, 330, 760, ty)
    bw, bh = 80, 160
    n = min(5, 1 + int(t / 1.0))
    topple = 5.4
    ang = 0.0
    if t > topple:
        u = t - topple
        ang = min(math.radians(35), 0.6 * u * u * 3 + 0.02)
    elif t > 4.3:
        ang = math.radians(3) * math.sin((t - 4.3) * 12) * (t - 4.3)
    fr = Frame(545 + bw / 2 if t > topple else 545, ty, ang)
    off = -bw / 2 if t > topple else 0
    for i in range(n):
        drop = 0
        if i == n - 1 and n < 5:
            drop = max(0, 120 * (1 - ease((t - (n - 1) * 1.0) / 0.4)))
        draw_bottle(d, fr, off, i * bh + drop, bw, bh)
    stick(d, 170, ty + 200, pose=0.5 + 0.5 * math.sin(t * 5))
    stick(d, 860, ty + 200, pose=0.5 + 0.5 * math.sin(t * 5 + 2))
    if t < topple:
        lbl(d, (90, 360), f"STACK: {n}", CYAN, 60)
    else:
        lbl(d, (90, 360), "...AND IT FALLS", RED, 60)
    cur_caption(im, T)
    return R.fade(im, t, 99, fin=0.15)

# ---------- s2: single bottle, CoM, base, tipping ----------
def s2(t, T):
    im, d = R.base()
    T2, T3 = S[2] - S[1], S[3] - S[1]
    gy = 1230
    d.line([(60, gy), (1020, gy)], fill=GREY, width=6)
    bw, bh = 200, 560
    hw = bw / 2
    hc = bh * 0.78 * 0.47     # CoM height (water-filled body), approx
    crit = math.atan(hw / hc)
    ang = 0.0
    if t < T2:
        lbl(d, (90, 360), "CENTER OF MASS", YEL, 60)
    elif t < T3:
        lbl(d, (90, 360), "BASE OF SUPPORT", GREEN, 60)
        u = t - T2 - 0.6
        ang = math.radians(16) * math.sin(math.pi * clamp(u / 2.6)) if u > 0 else 0
    else:
        u = t - T3
        ang = crit * 1.25 * ease(u / 1.6)
        if u > 1.6:
            ang = crit * 1.25 + (u - 1.6) ** 2 * 2.5
        ang = min(ang, math.radians(90))
        lbl(d, (90, 360), "PAST THE EDGE", RED, 60)
    px = 470 + hw          # pivot = right base corner
    fr = Frame(px, gy, ang)
    draw_bottle(d, fr, -hw, 0, bw, bh)
    cm = fr.p(-hw, hc)
    over = ang > crit
    col = RED if over else GREEN
    if t >= T2 - 0.2:
        d.line([(px - bw if ang == 0 else fr.p(-bw, 0)[0], gy + 4), (px, gy + 4)], fill=GREEN, width=14) if ang < 0.01 else None
        bl = fr.p(-bw, 0)
        d.line([bl, (px, gy)], fill=GREEN, width=14)
        dashed_v(d, cm[0], cm[1], gy - 4, col)
        d.ellipse([cm[0] - 10, gy - 10, cm[0] + 10, gy + 10], fill=col, outline=(0, 0, 0), width=3)
    if t > 0.6:
        com_dot(d, cm, YEL, 20)
    if t > 0.6 and t < T2:
        arrow(d, (cm[0], cm[1] + 30), (cm[0], cm[1] + 190), ORANGE, w=12, head=34)
        lbl(d, (cm[0] + 30, cm[1] + 80), "weight", ORANGE, 44)
    if T2 <= t < T3:
        lbl(d, (360, gy + 30), "base", GREEN, 44)
    if t >= T3 and ang < math.radians(70):
        # torque arc around pivot
        a0 = 200
        d.arc([px - 90, gy - 90, px + 90, gy + 90], 210, 300, fill=RED if over else GREY, width=8)
        if over:
            lbl(d, (px - 330, gy + 30), "TORQUE", RED, 48)
    if t >= T3 and over and t - T3 > 1.0:
        ctext(d, 470, "IT TIPS", RED, 64)
    cur_caption(im, T)
    return im

# ---------- s3: stack, combined CoM at each joint ----------
def s3(t, T):
    im, d = R.base()
    gy = 1250
    d.line([(60, gy), (1020, gy)], fill=GREY, width=6)
    bw, bh = 120, 205
    n = 4
    x0 = 420
    fr = Frame(x0, gy, 0)
    for i in range(n):
        draw_bottle(d, fr, 0, i * bh, bw, bh)
    lbl(d, (90, 360), "EVERY JOINT", CYAN, 60)
    # joints: top of cap of bottle i (i=0..n-2). CoM of bottles above at height
    hc = bh * 0.78 * 0.47
    nw = bw * 0.42
    for j in range(n - 1):
        k = clamp((t - 0.6 - (n - 2 - j) * 1.2) / 0.5)
        if k <= 0:
            continue
        above = list(range(j + 1, n))
        cy_l = sum(i * bh + hc for i in above) / len(above)
        cm = fr.p(0, cy_l)
        jy = fr.p(0, (j + 1) * bh)[1]
        # highlight contact (cap) width
        d.line([(x0 - nw / 2 - 6, jy), (x0 + nw / 2 + 6, jy)], fill=GREEN, width=12)
        col = [YEL, PINK, CYAN][j % 3]
        # bracket for "everything above"
        bx = x0 + bw / 2 + 40 + j * 40
        ytop = fr.p(0, n * bh)[1]
        d.line([(bx, ytop), (bx, jy)], fill=col, width=6)
        d.line([(bx - 14, ytop), (bx, ytop)], fill=col, width=6)
        d.line([(bx - 14, jy), (bx, jy)], fill=col, width=6)
        com_dot(d, (bx, cm[1]), col, 14)
        dashed_v(d, x0 + 3 * j - 3, cm[1], jy, col, w=4)
    if t > 4.0:
        lbl(d, (680, 700), "everything", WHITE, 40)
        lbl(d, (680, 745), "above...", WHITE, 40)
        lbl(d, (680, 1050), "...over", GREEN, 40)
        lbl(d, (680, 1095), "the cap", GREEN, 40)
    cur_caption(im, T)
    return im

# ---------- s4: short vs tall tower, tipping angle ----------
def tower_crit(n, bw, bh):
    hc = (n * bh) / 2 * 0.95
    return math.atan((bw / 2) / hc), hc

def s4(t, T):
    im, d = R.base()
    gy = 1250
    d.line([(60, gy), (1020, gy)], fill=GREY, width=6)
    lbl(d, (90, 360), "SAME TILT", YEL, 60)
    bw, bh = 90, 130
    tilt = math.radians(14) * ease((t - 0.8) / 2.5)
    for (n, cx, name) in ((2, 200, "2 bottles"), (5, 470, "5 bottles")):
        crit, hc = tower_crit(n, bw, bh)
        ang = tilt
        if tilt > crit:
            # topple beyond critical
            ang = crit + (tilt - crit) + max(0, t - (0.8 + 2.5 * 0.0) - 2.4) ** 2 * 2.0
            ang = min(ang, math.radians(40))
        px = cx + bw / 2
        fr = Frame(px, gy, ang)
        for i in range(n):
            draw_bottle(d, fr, -bw / 2, i * bh, bw, bh)
        cm = fr.p(-bw / 2, hc)
        over = ang >= crit
        col = RED if over else GREEN
        d.line([fr.p(-bw, 0), (px, gy)], fill=GREEN, width=12)
        if ang < math.radians(60):
            dashed_v(d, cm[0], cm[1], gy - 4, col)
            com_dot(d, cm, YEL, 16)
        lbl(d, (cx - 80, gy + 30), name, WHITE, 42)
        if t > 3.0:
            lbl(d, (cx - 80, gy + 80), "falls" if over else "stands", col, 42)
    cur_caption(im, T)
    return im

# ---------- s5: offset accumulation + shrinking margin ----------
def s5(t, T):
    im, d = R.base()
    T7 = S[7] - S[6]
    gy = 1250
    d.line([(60, gy), (1020, gy)], fill=GREY, width=6)
    bw, bh = 105, 150
    n = 5
    x0 = 400
    nw = bw * 0.42
    hc = bh * 0.78 * 0.47
    if t < T7:
        lbl(d, (90, 360), "ERRORS ADD UP", PINK, 60)
        off = 46 * ease((t - 0.8) / 2.2)
        fr = Frame(x0, gy, 0)
        draw_bottle(d, fr, 0, 0, bw, bh)
        for i in range(1, n):
            draw_bottle(d, fr, off, i * bh, bw, bh)
        # CoM of bottles 1..n-1 vs cap of bottle 0
        cy = sum(i * bh + hc for i in range(1, n)) / (n - 1)
        cm = fr.p(off, cy)
        jy = gy - bh
        over = abs(off) > nw / 2
        col = RED if over else GREEN
        d.line([(x0 - nw / 2 - 4, jy), (x0 + nw / 2 + 4, jy)], fill=GREEN, width=12)
        dashed_v(d, cm[0], cm[1], jy - 4, col)
        com_dot(d, cm, YEL, 16)
        if t > 0.8:
            arrow(d, (x0 + bw / 2 + off + 20, gy - bh * 1.5), (x0 + bw / 2 + off + 20 + 100, gy - bh * 1.5), PINK, w=10, head=28)
            lbl(d, (x0 + bw / 2 + off + 20, gy - bh * 1.5 - 70), "sloppy", PINK, 40)
        if t > 2.0:
            lbl(d, (620, 560), "all 4 above", WHITE, 40)
            lbl(d, (620, 605), "shift too", WHITE, 40)
        if over and t > 3.0:
            lbl(d, (620, 760), "OFF THE CAP", RED, 52)
    else:
        tt = t - T7
        lbl(d, (90, 360), "MARGIN FOR ERROR", YEL, 60)
        # bars: tilt angle that still stands, per stack height (rigid-tower model)
        bw2, bh2 = 110, 165
        for i, n2 in enumerate(range(1, 7)):
            crit, _ = tower_crit(n2, bw2, bh2)
            k = ease((tt - i * 0.35) / 0.5)
            wbar = 600 * crit / tower_crit(1, bw2, bh2)[0] * k
            y = 520 + i * 105
            col = GREEN if n2 <= 2 else (YEL if n2 <= 4 else RED)
            lbl(d, (90, y - 6), f"{n2}", WHITE, 50)
            if wbar > 4:
                d.rounded_rectangle([170, y, 170 + wbar, y + 60], radius=14, fill=col)
        lbl(d, (170, 1170), "safe tilt, by number of bottles", GREY, 36)
    cur_caption(im, T)
    return im

# ---------- s6: payoff + follow ----------
def s6(t, T):
    im, d = R.base()
    T9 = S[9] - S[8]
    if t < T9:
        gy = 1130
        table(d, 330, 760, gy)
        bw, bh = 80, 140
        fr = Frame(545, gy, 0)
        for i in range(5):
            draw_bottle(d, fr, 0, i * bh, bw, bh)
        dashed_v(d, 545, 380, gy - 4, GREEN, w=5)
        stick(d, 150, gy + 200, pose=1.0)
        lbl(d, (90, 360), "CENTERED", GREEN, 60)
        if t > 1.5:
            lbl(d, (800, 1000), "kicks", PINK, 44)
            lbl(d, (800, 1050), "over", PINK, 44)
            lbl(d, (800, 1100), "here", PINK, 44)
        cur_caption(im, T)
        return im
    tt = t - T9
    rr = random.Random(7)
    for i in range(18):
        x = rr.uniform(60, W - 200); y = (rr.uniform(0, H) + 140 * tt) % H
        if 330 < y < 1450 and not (680 < y < 1150):
            fr = Frame(x, y, tt * rr.uniform(-1.5, 1.5) + i)
            draw_bottle(d, fr, 0, 0, 34, 80)
    f = font(84); s = "FOLLOW"; tw = d.textlength(s, font=f)
    d.text(((W - tw) / 2, 760), s, font=f, fill=YEL, stroke_width=8, stroke_fill=(0, 0, 0))
    caption(im, CAPS[9], 0.1, tt, y=930, size=64)
    return R.fade(im, t, SCENES[-1][2] - SCENES[-1][1], fout=0.5)

FN = dict(s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s6=s6)

if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        ims = []
        for a in sys.argv[2:]:
            nm, tt = a.split("@"); tt = float(tt)
            st = [x[1] for x in SCENES if x[0] == nm][0]
            ims.append(FN[nm](tt, st + tt).convert("RGB"))
        for i, x in enumerate(ims): x.save(f"out/still{i}.png")
        sm = [x.resize((360, 640)) for x in ims]
        m = Image.new("RGB", (360 * len(sm), 640))
        for i, x in enumerate(sm): m.paste(x, (360 * i, 0))
        m.save("out/contact.png")
    else:
        for nm in sys.argv[2:]:
            a, b = [(x[1], x[2]) for x in SCENES if x[0] == nm][0]
            R.render_scene(lambda t, T, f=FN[nm]: f(t, T), a, b, f"out/{nm}.mp4")
