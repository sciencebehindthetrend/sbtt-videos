# Episode: "In this town everybody goes out partying except me" — basketball shot arc (entry angle, launch angle, backspin)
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
BALL = (240, 120, 40)
GREY = (150, 160, 190)

CAPS = [
    "Everyone's out *partying...* except you, shooting *hoops* at midnight.",
    "The rim is not even *twice* as wide as the ball.",
    "The ball only sees the hoop from the *angle* it falls in.",
    "Come in *flat:* the opening shrinks. Below *~32°,* no clean way in.",
    "Drop in *steeply:* the hoop looks almost *full* *size.*",
    "Great shooters launch *high.* Higher arc = *steeper* fall.",
    "Too high? You need *extra* *power,* and that means *extra* *error.*",
    "Free-throw sweet spot: launch at roughly *50°.*",
    "*Backspin:* friction at the rim *drains* speed. Soft bounce, *drops* *in.*",
    "While they party, you run a *projectile* *experiment.* Shoot *high.*",
    "Follow for the science behind the *next* *trend.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[3]), ("s3", S[3], S[5]), ("s4", S[5], S[8]),
          ("s5", S[8], S[9]), ("s6", S[9], TOTAL)]

def cur_caption(im, T):
    i = max(j for j in range(len(S)) if S[j] - 0.1 <= T) if T >= S[0] - 0.1 else None
    if i is not None:
        caption(im, CAPS[i], S[i] - 0.1, T, y=1380, size=60)

def lbl(d, xy, s, col, size=46):
    d.text(xy, s, font=font(size), fill=col, stroke_width=5, stroke_fill=(0, 0, 0))

def ctext(d, y, s, col, size=56):
    tw = d.textlength(s, font=font(size))
    lbl(d, ((W - tw) / 2, y), s, col, size)

def ball(d, x, y, r, rot=0.0):
    d.ellipse([x - r, y - r, x + r, y + r], fill=BALL, outline=(0, 0, 0), width=max(3, int(r / 12)))
    w = max(2, int(r / 14))
    # seams rotate with rot
    for k in range(2):
        a = rot + k * math.pi / 2
        d.line([(x - r * math.cos(a), y - r * math.sin(a)), (x + r * math.cos(a), y + r * math.sin(a))], fill=(0, 0, 0), width=w)
    d.arc([x - r * 0.55 + r * 0.9 * math.cos(rot), y - r * 1.2, x + r * 0.55 + r * 0.9 * math.cos(rot), y + r * 1.2], 0, 360, fill=(0, 0, 0), width=w) if False else None

def hoop(d, cx, cy, half=110, board=True):
    if board:
        d.rectangle([cx + half + 10, cy - 190, cx + half + 26, cy + 40], fill=WHITE, outline=(0, 0, 0))
        d.line([(cx + half + 18, cy + 40), (cx + half + 18, cy + 90)], fill=GREY, width=8)
    # net
    for i in range(7):
        x0 = cx - half + i * (2 * half) / 6
        x1 = cx - half * 0.6 + i * (1.2 * half) / 6
        d.line([(x0, cy), (x1, cy + 110)], fill=WHITE, width=3)
    for k in (40, 80):
        f = k / 110
        hw = half * (1 - 0.4 * f)
        d.line([(cx - hw, cy + k), (cx + hw, cy + k)], fill=WHITE, width=3)
    d.line([(cx - half, cy), (cx + half + 10, cy)], fill=RED, width=10)

def stick(d, x, y, arms_up=0.0, col=WHITE):
    d.ellipse([x - 24, y - 200, x + 24, y - 152], fill=col)
    d.line([(x, y - 152), (x, y - 70)], fill=col, width=10)
    d.line([(x, y - 70), (x - 26, y)], fill=col, width=10)
    d.line([(x, y - 70), (x + 26, y)], fill=col, width=10)
    a = math.radians(-30 - 80 * arms_up)
    d.line([(x, y - 135), (x + 70 * math.cos(a), y - 135 + 70 * math.sin(a))], fill=col, width=10)
    return (x + 70 * math.cos(a), y - 135 + 70 * math.sin(a))

# ---------- s1: hook ----------
def s1(t, T):
    im, d = R.base()
    rr = random.Random(4)
    # distant party lights (top), dimming
    fade_party = clamp(1 - (t - 3.0) / 1.5)
    if fade_party > 0:
        for i in range(30):
            x = rr.uniform(80, 1000); y = rr.uniform(340, 560)
            c = rr.choice([PINK, CYAN, YEL, (180, 120, 255)])
            on = (math.sin(t * 6 + i) > 0)
            if on:
                cc = tuple(int(BG[j] + (c[j] - BG[j]) * fade_party) for j in range(3))
                d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=cc)
        lbl(d, (90, 590), "EVERYONE: PARTYING", tuple(int(BG[j] + (PINK[j] - BG[j]) * fade_party) for j in range(3)), 52)
    if t > 3.0:
        k = ease((t - 3.0) / 0.4)
        f = font(int(78 * (0.6 + 0.4 * k)))
        s = "EXCEPT YOU"; tw = d.textlength(s, font=f)
        d.text(((W - tw) / 2, 400), s, font=f, fill=YEL, stroke_width=7, stroke_fill=(0, 0, 0))
    # court + moon
    d.ellipse([820, 540, 900, 620], fill=(230, 230, 210)) if t > 3.0 else None
    GY = 1230
    d.line([(60, GY), (1020, GY)], fill=GREY, width=6)
    hx, hy = 780, 780
    hoop(d, hx, hy)
    d.line([(hx + 128, hy + 90), (hx + 128, GY)], fill=GREY, width=10)
    # repeating shot
    per = 2.2
    ph = (t % per) / per
    sx, sy = 200, GY
    up = clamp(ph / 0.2)
    hand = stick(d, sx, sy, arms_up=up)
    if ph < 0.2:
        bx, by = hand
    else:
        u = (ph - 0.2) / 0.6
        u = clamp(u)
        p0 = (sx + 40, sy - 230); p1 = (hx, hy - 20)
        bx = p0[0] + (p1[0] - p0[0]) * u
        by = p0[1] + (p1[1] - p0[1]) * u - 520 * u * (1 - u) * 1.6
        if ph > 0.8:
            bx = hx; by = hy - 20 + (ph - 0.8) / 0.2 * 300
    ball(d, bx, by, 36, rot=-t * 8)
    cur_caption(im, T)
    return R.fade(im, t, 99, fin=0.15)

# ---------- s2: sizes ----------
SC = 10  # px per cm
HOOP_D, BALL_D = 45.7, 23.9
def s2(t, T):
    im, d = R.base()
    T2 = S[2] - S[1]
    lbl(d, (90, 380), "TO SCALE", CYAN, 60)
    cx, ry = 540, 860
    hw = HOOP_D * SC / 2
    k = ease(t / 0.8)
    # rim top view (ellipse) and ball
    d.ellipse([cx - hw, ry - 70, cx + hw, ry + 70], outline=RED, width=12)
    br = BALL_D * SC / 2 * k
    if br > 2:
        ball(d, cx, ry - 230, br)
    if t > 0.9:
        y = 1010
        d.line([(cx - hw, y), (cx + hw, y)], fill=RED, width=6)
        for x in (cx - hw, cx + hw):
            d.line([(x, y - 18), (x, y + 18)], fill=RED, width=6)
        ctext(d, y + 25, "rim  45.7 cm", RED, 44)
        y2 = 560
        bw = BALL_D * SC / 2
        lbl(d, (cx + bw + 30, ry - 260), "ball", BALL, 44)
        lbl(d, (cx + bw + 30, ry - 210), "~24 cm", BALL, 44)
    if t > T2:
        tt = t - T2
        kk = ease(tt / 0.6)
        # tilt: ellipse squashes as if seen along a shallow path
        if kk > 0:
            ctext(d, 1130, "...but seen from an ANGLE", YEL, 50)
    cur_caption(im, T)
    return im

# ---------- s3: entry angle window ----------
RC = (560, 1150)
def window_scene(d, th_deg, t):
    th = math.radians(th_deg)
    hw = HOOP_D * SC / 2
    # rim side view
    d.line([(RC[0] - hw - 40, RC[1]), (RC[0] - hw, RC[1])], fill=GREY, width=4)
    for x in (RC[0] - hw, RC[0] + hw):
        d.ellipse([x - 12, RC[1] - 12, x + 12, RC[1] + 12], fill=RED, outline=(0, 0, 0), width=3)
    d.rectangle([RC[0] + hw + 14, RC[1] - 300, RC[0] + hw + 30, RC[1] + 40], fill=WHITE)
    # travel direction: coming from upper-left, moving down-right at angle th below horizontal
    u = (math.cos(th), math.sin(th))
    n = (-math.sin(th), math.cos(th))
    open_w = HOOP_D * SC * math.sin(th)
    # path axis through rim centre
    L = 520
    for s in range(-L, 0, 36):
        p = (RC[0] + u[0] * s, RC[1] + u[1] * s)
        q = (RC[0] + u[0] * (s + 18), RC[1] + u[1] * (s + 18))
        d.line([p, q], fill=(110, 120, 150), width=4)
    # "window" the ball sees: perpendicular segment through rim centre
    ok = open_w > BALL_D * SC
    col = GREEN if ok else RED
    off = 170
    wc = (RC[0] - u[0] * off, RC[1] - u[1] * off)
    a = (wc[0] - n[0] * open_w / 2, wc[1] - n[1] * open_w / 2)
    b = (wc[0] + n[0] * open_w / 2, wc[1] + n[1] * open_w / 2)
    # projection lines from rim edges, parallel to the path
    for e, q in ((a, (RC[0] + hw, RC[1])), (b, (RC[0] - hw, RC[1]))):
        for s_ in range(0, 1000, 30):
            f0, f1 = s_ / 1000, min(1, (s_ + 15) / 1000)
            d.line([(q[0] + (e[0] - q[0]) * f0, q[1] + (e[1] - q[1]) * f0), (q[0] + (e[0] - q[0]) * f1, q[1] + (e[1] - q[1]) * f1)], fill=col, width=3)
    d.line([a, b], fill=col, width=12)
    # ball upstream
    bs = -420
    br = BALL_D * SC / 2
    bx, by = RC[0] + u[0] * bs, RC[1] + u[1] * bs
    ball(d, bx, by, br, rot=t * 3)
    # gauge
    gy = 445
    lbl(d, (90, gy), f"entry angle  {th_deg:.0f}°", WHITE, 50)
    gx0 = 90
    d.rounded_rectangle([gx0, gy + 80, gx0 + open_w * 1.6, gy + 120], radius=12, fill=col)
    lbl(d, (gx0 + open_w * 1.6 + 16, gy + 72), "opening", col, 38)
    d.rounded_rectangle([gx0, gy + 140, gx0 + BALL_D * SC * 1.6, gy + 180], radius=12, fill=BALL)
    lbl(d, (gx0 + BALL_D * SC * 1.6 + 16, gy + 132), "ball", BALL, 38)
    return ok

def s3(t, T):
    im, d = R.base()
    T4 = S[4] - S[3]
    if t < T4:
        lbl(d, (90, 360), "COMING IN FLAT", RED, 60)
        th = 45 - 25 * ease((t - 0.3) / 3.0)
        ok = window_scene(d, th, t)
        if not ok:
            ctext(d, 1235, "NO CLEAN WAY IN", RED, 56)
    else:
        tt = t - T4
        lbl(d, (90, 360), "DROPPING STEEP", GREEN, 60)
        th = 20 + 50 * ease(tt / 2.0)
        window_scene(d, th, t)
        if tt > 2.0:
            ctext(d, 1235, "ALMOST FULL SIZE", GREEN, 56)
    cur_caption(im, T)
    return im

# ---------- s4: trajectories ----------
G = 9.81
DX, DY = 3.9, 0.95       # release -> rim centre (m), free-throw-like
PX = 150                 # px per metre
P0 = (150, 1050)
def traj(alpha_deg):
    a = math.radians(alpha_deg)
    v2 = G * DX * DX / (2 * math.cos(a) ** 2 * (DX * math.tan(a) - DY))
    v = math.sqrt(v2)
    tf = DX / (v * math.cos(a))
    vy_end = v * math.sin(a) - G * tf
    entry = math.degrees(math.atan2(-vy_end, v * math.cos(a)))
    pts = []
    for i in range(61):
        tt = tf * i / 60
        x = v * math.cos(a) * tt; y = v * math.sin(a) * tt - G * tt * tt / 2
        pts.append((P0[0] + x * PX, P0[1] - y * PX))
    return v, entry, pts

TRAJ = {a: traj(a) for a in (35, 50, 68)}
def s4(t, T):
    im, d = R.base()
    T6, T7 = S[6] - S[5], S[7] - S[5]
    hx, hy = P0[0] + DX * PX, P0[1] - DY * PX
    hoop(d, hx, hy, half=38, board=True)
    stick(d, P0[0] - 20, P0[1] + 200, arms_up=1.0)
    d.line([(60, P0[1] + 200), (1020, P0[1] + 200)], fill=GREY, width=6)
    if t < T6:
        lbl(d, (90, 370), "LAUNCH HIGH", YEL, 60)
        show = [(35, GREY), (50, YEL)]
    elif t < T7:
        lbl(d, (90, 370), "TOO HIGH?", RED, 60)
        show = [(35, GREY), (50, YEL), (68, RED)]
    else:
        lbl(d, (90, 370), "SWEET SPOT", GREEN, 60)
        show = [(35, (90, 95, 120)), (50, GREEN), (68, (120, 70, 70))]
    for a, col in show:
        v, entry, pts = TRAJ[a]
        t0 = {35: 0.2, 50: 1.2, 68: T6 + 0.3}[a]
        k = clamp((t - t0) / 1.0)
        n = int(60 * k)
        if n > 1:
            d.line(pts[:n + 1], fill=col, width=7, joint="curve")
            if n >= 60 and a != 35 or (a == 35 and n >= 60):
                x, y = pts[-1]
    # labels
    if t > 0.9:
        lbl(d, (260, 1095), f"launch 35°: entry ~{round(TRAJ[35][1] / 5) * 5:.0f}°, too flat", GREY, 34)
    if t > 2.0:
        lbl(d, (260, 1140), f"launch 50°: entry ~{round(TRAJ[50][1] / 5) * 5:.0f}°", YEL if t < T7 else GREEN, 34)
    if t > T6 + 1.2:
        lbl(d, (260, 1185), f"launch 68°: entry ~{round(TRAJ[68][1] / 5) * 5:.0f}°", RED, 34)
        # speed bars
        y = 1240 - 140
    if t > T6 + 1.8 and t < T7:
        lbl(d, (90, 450), "launch speed needed:", WHITE, 40)
        vmin = min(x[0] for x in TRAJ.values())
        for i, (a, col) in enumerate([(35, GREY), (50, YEL), (68, RED)]):
            v = TRAJ[a][0]
            w = 250 + (v - vmin) * 260
            yy = 505 + i * 50
            d.rounded_rectangle([280, yy, 280 + w * ease((t - T6 - 1.8) / 0.6), yy + 40], radius=12, fill=col)
            lbl(d, (110, yy - 4), f"{a}°", col, 38)
    if t >= T7:
        kk = ease((t - T7) / 0.5)
        f = font(int(110 * (0.6 + 0.4 * kk)))
        s = "~50°"; tw = d.textlength(s, font=f)
        d.text(((W - tw) / 2, 440), s, font=f, fill=GREEN, stroke_width=8, stroke_fill=(0, 0, 0))
        ctext(d, 575, "steep enough, least power", WHITE, 44)
    cur_caption(im, T)
    return im

# ---------- s5: backspin ----------
def s5(t, T):
    im, d = R.base()
    lbl(d, (90, 370), "BACKSPIN", CYAN, 60)
    rx, ry = 430, 1000
    bdx = 820
    d.rectangle([bdx, 640, bdx + 18, 1060], fill=WHITE)
    d.line([(rx, ry), (bdx, ry)], fill=RED, width=10)
    d.ellipse([rx - 16, ry - 16, rx + 16, ry + 16], fill=RED, outline=(0, 0, 0), width=3)
    br = 90
    hit = 1.6
    rc = br + 16
    cx0, cy0 = rx - 0.55 * rc, ry - 0.83 * rc   # contact position (ball on top-left of front rim)
    spin = -t * 7
    if t < hit:
        u = t / hit
        bx = 150 + (cx0 - 150) * u
        by = 560 + (cy0 - 560) * u - 140 * math.sin(math.pi * u) * 0.0 + 0
        by = cy0 - (1 - u) * (cy0 - 560) * (1 - u)
        sp = 1.0
    else:
        u = clamp((t - hit) / 2.6)
        if u < 0.55:
            v = u / 0.55
            bx = cx0 + (640 - cx0) * v
            by = cy0 - 70 * math.sin(math.pi * v) + (ry - br - 20 - cy0) * v
        else:
            v = (u - 0.55) / 0.45
            bx = 640; by = ry - br - 20 + 320 * v * v
        sp = 1.0 - 0.75 * ease((t - hit) / 0.6)
        spin = -hit * 7 - (t - hit) * 2.5
    ball(d, bx, by, br, rot=spin)
    if t < hit + 1.6:
        d.arc([bx - br - 26, by - br - 26, bx + br + 26, by + br + 26], 200, 320, fill=CYAN, width=8)
        a = math.radians(200)
        tip = (bx + (br + 26) * math.cos(a), by + (br + 26) * math.sin(a))
        arrow(d, (tip[0] + 8, tip[1] - 20), tip, CYAN, w=8, head=26)
        lbl(d, (bx - br - 60, by - br - 100), "backspin", CYAN, 40)
        L = 190 * sp
        arrow(d, (bx + br + 20, by), (bx + br + 20 + L, by), YEL, w=12, head=34)
        lbl(d, (bx + br + 20, by - 64), "speed", YEL, 38)
    if t > hit:
        lbl(d, (110, ry + 40), "friction", ORANGE, 44)
        arrow(d, (rx - 10, ry - 30), (rx - 120, ry - 30), ORANGE, w=10, head=30) if t < hit + 1.6 else None
    if t > hit + 2.4:
        ctext(d, 470, "SOFT BOUNCE, DROPS IN", GREEN, 56)
    cur_caption(im, T)
    return im

# ---------- s6: payoff + follow ----------
def s6(t, T):
    im, d = R.base()
    T10 = S[10] - S[9]
    if t < T10:
        hx, hy = 700, 760
        hoop(d, hx, hy)
        _, _, pts = TRAJ[50]
        # rescale trajectory into this frame
        k = clamp(t / 2.4)
        n = int(60 * k)
        mp = [((x - P0[0]) * 0.8 + 140, (y - P0[1]) * 0.8 + 760 + DY * PX * 0.8 - 20) for x, y in pts]
        mp = [(x * (hx - 140) / (mp[-1][0] - 140 if mp[-1][0] != 140 else 1) - 140 * ((hx - 140) / (mp[-1][0] - 140)) + 140, y) for x, y in mp]
        if n > 1:
            d.line(mp[:n + 1], fill=YEL, width=6, joint="curve")
            bx, by = mp[n]
        else:
            bx, by = mp[0]
        if k >= 1:
            by = by + min(220, (t - 2.4) * 400)
        ball(d, bx, by, 34, rot=-t * 8)
        if t > 2.6:
            ctext(d, 1080, "SHOOT HIGH", YEL, 84)
        cur_caption(im, T)
        return im
    tt = t - T10
    rr = random.Random(5)
    for i in range(36):
        x = rr.uniform(0, W); y = (rr.uniform(0, H) + 120 * tt) % H
        if 330 < y < 1600 and not (680 < y < 1090 and 100 < x < 980):
            ball(d, x, y, rr.uniform(12, 22), rot=tt * 3 + i)
    f = font(84); s = "FOLLOW"; tw = d.textlength(s, font=f)
    d.text(((W - tw) / 2, 760), s, font=f, fill=YEL, stroke_width=8, stroke_fill=(0, 0, 0))
    caption(im, CAPS[10], 0.1, tt, y=930, size=64)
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
