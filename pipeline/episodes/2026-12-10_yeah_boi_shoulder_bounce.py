# Episode 2026-12-10 (TREND PHYSICS #16): "Yeah Boi baby shoulder dance" (carry a child on your shoulders and
# bounce them to the beat of the "Yeah Boi" audio, holding their feet/legs; Fresh on Virlo, 84 creators/week vs 3,
# 81.4M views as of 2026-12-10).
# Signature = the shouted "Yeah boi!" + the shoulder bounce while holding the kid's feet (voice + caption + burst).
# Physics: apparent weight. Shoulder force N = m (g + a_up).
#  - standing still: a = 0 -> N = mg (exactly the kid's weight)
#  - bottom of the bounce (stopping the fall + pushing up): a_up > 0 -> N > mg -> heavier
#  - top of the bounce (you start dropping): a_up < 0 -> N < mg -> lighter (roller-coaster drop feeling)
#  - shoulders accelerating down faster than g (faster than free fall): N would have to be negative -> contact is
#    lost, the kid lifts off unless you hold the feet.
# Run from a work dir containing timing.json.
import os, sys, math, json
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
RED = (235, 50, 60)
PURPLE = (180, 120, 255)
PANEL = (10, 12, 22)
GROUND = (120, 130, 160)
EP = 16

CAPS = [
    "*YEAH BOI!* Why do they get *heavier,* then *lighter?*",
    "Still: shoulders push *exactly* their weight.",
    "Dip + push up: you push *MORE.* *Heavier!*",
    "Top: you start *dropping.* *Lighter!*",
    "Like a *roller coaster* drop.",
    "Drop faster than *free fall:* they *float off.*",
    "*Hold the feet.* *YEAH BOI!*",
]
SCENES = [("s%d" % (i + 1), S[i], S[i + 1] if i + 1 < len(S) else TOTAL) for i in range(len(S))]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL
HOOK = "Heavier, then LIGHTER?"
PERIOD = 0.9          # bounce period (s), roughly on the beat
AMP = 0.55            # felt-weight swing (fraction of the kid's weight)


def base(T):
    if R._bg is None:
        R._bg = R.make_bg()
    im = R._bg.copy()
    d = ImageDraw.Draw(im)
    if T >= 2.0:
        k = ease((T - 2.0) / 0.3)
        t_ = f"TREND PHYSICS #{EP}"
        f = font(38)
        tw = d.textlength(t_, font=f)
        x0 = (W - tw) / 2
        y0 = 238 - (1 - k) * 30
        d.rounded_rectangle([x0 - 30, y0, x0 + tw + 30, y0 + 62], radius=31, fill=YEL)
        d.text((x0, y0 + 4), t_, font=f, fill=BG)
    return im, d


def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)


def cur_caption(im, T):
    i = max([j for j in range(len(S)) if S[j] - 0.1 <= T] or [0])
    t_in = -1.0 if i == 0 else S[i] - 0.1
    caption(im, CAPS[i], t_in, T, y=1380, size=56, maxw=820)


def cta(im, T):
    if not (CTA_A <= T < CTA_B):
        return
    d = ImageDraw.Draw(im)
    k = ease((T - CTA_A) / 0.3)
    w = 880
    x0 = 540 - w / 2
    y0 = 1262 + (1 - k) * 30
    d.rounded_rectangle([x0, y0, x0 + w, y0 + 92], radius=46, fill=PINK, outline=BLACK, width=5)
    d.text((540, y0 + 46), f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", font=font(38), fill=WHITE, anchor="mm",
           stroke_width=5, stroke_fill=BLACK)


def burst(d, cx, cy, k, text="YEAH BOI!", size=96, col=YEL):
    """Comic burst with the signature shout."""
    if k <= 0:
        return
    sc = 0.6 + 0.4 * ease(k)
    pts = []
    n = 14
    for i in range(2 * n):
        r = (150 if i % 2 == 0 else 105) * sc
        a = math.pi * i / n + 0.1
        pts.append((cx + r * 1.55 * math.cos(a), cy + r * 0.8 * math.sin(a)))
    d.polygon(pts, fill=PINK, outline=BLACK)
    txt(d, (cx, cy), text, int(size * sc), col, anchor="mm", sw=7)


# ---------------- the carrier + kid (front view) ----------------
def carrier(d, cx, gy, s, dip=0.0, lift=0.0, col=CYAN, kidcol=ORANGE, hold=True, hands_hi=0.0):
    """dip: 0..1 knee bend (body drops 60 units). lift: extra gap between kid and shoulders (units).
    Returns dict of key screen points."""
    drop = 60 * dip
    def P(x, y, dy=0.0):
        return (cx + x * s, gy + (y + dy) * s)
    lw = max(6, int(16 * s))
    # legs
    for sg in (-1, 1):
        foot = P(sg * 70, 0)
        knee = P(sg * (62 + 34 * dip), -200 + drop * 0.5)
        hip = P(sg * 42, -390 + drop)
        d.line([foot, knee, hip], fill=col, width=lw, joint="curve")
        d.line([foot, P(sg * 100, 0)], fill=col, width=lw)
    # torso
    d.line([P(0, -390, drop), P(0, -690, drop)], fill=col, width=lw)
    d.line([P(-42, -390, drop), P(42, -390, drop)], fill=col, width=lw)
    d.line([P(-115, -690, drop), P(115, -690, drop)], fill=col, width=lw)
    # kid (sits on the shoulders, moves with them unless lifted)
    kdy = drop - lift
    kl = max(5, int(12 * s))
    for sg in (-1, 1):
        d.line([P(sg * 22, -800, kdy), P(sg * 82, -735, kdy), P(sg * 84, -610, kdy)], fill=kidcol, width=kl, joint="curve")
    d.line([P(0, -800, kdy), P(0, -955, kdy)], fill=kidcol, width=kl)
    d.line([P(-30, -800, kdy), P(30, -800, kdy)], fill=kidcol, width=kl)
    for sg in (-1, 1):
        d.line([P(0, -925, kdy), P(sg * 70, -960, kdy), P(sg * 110, -1030, kdy)], fill=kidcol, width=kl, joint="curve")
    kx, ky = P(0, -1005, kdy)
    r = 44 * s
    d.ellipse([kx - r, ky - r, kx + r, ky + r], fill=BG, outline=kidcol, width=kl)
    # smile
    d.arc([kx - r * 0.5, ky - r * 0.35, kx + r * 0.5, ky + r * 0.45], 20, 160, fill=kidcol, width=max(3, int(6 * s)))
    # adult head (in front of kid's hips)
    hx, hy = P(0, -760, drop)
    r = 56 * s
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=BG, outline=col, width=lw)
    # arms: hands on the kid's ankles (hold) or out to the side
    for sg in (-1, 1):
        sh = P(sg * 115, -690, drop)
        if hold:
            ankle = P(sg * 84, -615, kdy)
            el = P(sg * 175, -600, drop)
            d.line([sh, el, ankle], fill=col, width=lw, joint="curve")
            d.ellipse([ankle[0] - 15 * s, ankle[1] - 15 * s, ankle[0] + 15 * s, ankle[1] + 15 * s], fill=col)
        else:
            el = P(sg * 190, -600 - 60 * hands_hi, drop)
            hand = P(sg * 230, -500 - 230 * hands_hi, drop)
            d.line([sh, el, hand], fill=col, width=lw, joint="curve")
    return dict(sh_l=P(-115, -690, drop), sh_r=P(115, -690, drop), kid_hip=P(0, -800, kdy), kid_head=(kx, ky),
                ankle_l=P(-84, -615, kdy), ankle_r=P(84, -615, kdy), head=(hx, hy))


def ground(d, x0, x1, y):
    d.line([(x0, y), (x1, y)], fill=GROUND, width=6)


def bounce(t):
    """returns (dip 0..1, felt-weight factor). dip = (1-cos)/2 -> top at t=0; factor = 1 - AMP*cos."""
    ph = 2 * math.pi * t / PERIOD
    return (1 - math.cos(ph)) / 2, 1 - AMP * math.cos(ph)


def meter(d, f, x=860, y0=470, y1=900, label=True):
    """Felt-weight gauge. f = 1 normal."""
    d.rounded_rectangle([x - 34, y0, x + 34, y1], radius=34, fill=PANEL, outline=WHITE, width=4)
    ym = (y0 + y1) / 2
    d.line([(x - 50, ym), (x + 50, ym)], fill=WHITE, width=4)
    fy = ym - (f - 1) / (AMP + 0.5) * (y1 - y0) / 2
    fy = max(y0 + 18, min(y1 - 18, fy))
    col = ORANGE if f > 1.12 else (CYAN if f < 0.88 else GREEN)
    d.rounded_rectangle([x - 22, min(fy, ym), x + 22, max(fy, ym)], radius=10, fill=col)
    d.ellipse([x - 30, fy - 30, x + 30, fy + 30], fill=col, outline=BLACK, width=4)
    if label:
        txt(d, (x, y0 - 50), "FELT", 34, WHITE, anchor="ma", sw=4)
        txt(d, (x, y1 + 14), "WEIGHT", 34, WHITE, anchor="ma", sw=4)


def force_arrows(d, pts, f_up, show_down=True, scale=170, x_off=0):
    """kid's weight (pink, down, from kid hips) and shoulder push (cyan, up, under right shoulder)."""
    kx, ky = pts["kid_hip"]
    if show_down:
        arrow(d, (kx - 205 + x_off, ky - 40), (kx - 205 + x_off, ky - 40 + scale), PINK, w=16, head=40)
        txt(d, (kx - 205 + x_off, ky - 92), "KID", 40, PINK, anchor="ma", sw=5)
    if f_up > 0.02:
        sx, sy = pts["sh_r"]
        L = scale * f_up
        arrow(d, (sx + 70 + x_off, sy + 20 + L), (sx + 70 + x_off, sy + 20), CYAN, w=16, head=40)
        txt(d, (sx + 70 + x_off, sy + 40 + L), "PUSH", 40, CYAN, anchor="ma", sw=5)


GY, CX, SC = 1230, 430, 0.6


# ---------------- s1: hook ----------------
def s1(t, T):
    im, d = base(T)
    dip, f = bounce(t)
    pts = carrier(d, CX, GY, SC, dip=dip)
    ground(d, 120, 760, GY + 4)
    meter(d, f)
    ty = 330 if T >= 2.0 else 262
    txt(d, (540, ty), HOOK, 72, YEL, anchor="ma", sw=8)
    # "YEAH BOI!" shout on every beat for the first second, then labels flash HEAVIER / LIGHTER
    if t < 1.6:
        burst(d, 540, 490 if T >= 2.0 else 470, max(0.7, clamp(t / 0.2)), size=84)
    else:
        lab = "HEAVIER!" if f > 1 else "LIGHTER!"
        col = ORANGE if f > 1 else CYAN
        txt(d, (540, 470), lab, 84, col, anchor="ma", sw=8)
    cur_caption(im, T)
    return im


# ---------------- s2: standing still, push = weight ----------------
def s2(t, T):
    im, d = base(T)
    txt(d, (540, 345), "STANDING STILL", 66, GREEN, anchor="ma")
    zoom = 1.0 + 0.12 * ease((t - 1.8) / 0.5)
    s = SC * zoom
    pts = carrier(d, CX, GY, s)
    ground(d, 120, 760, GY + 4)
    meter(d, 1.0)
    if t > 0.4:
        k = ease((t - 0.4) / 0.4)
        force_arrows(d, pts, k * 1.0, show_down=True)
    if t > 1.4:
        txt(d, (540, 440), "PUSH = WEIGHT", 64, WHITE, anchor="ma", sw=6)
    cur_caption(im, T)
    return im


# ---------------- s3: dip + push -> heavier ----------------
def s3(t, T):
    im, d = base(T)
    txt(d, (540, 345), "DIP + PUSH UP", 66, ORANGE, anchor="ma")
    # slow bounce, held at the bottom where push is largest
    tt = PERIOD / 2 * ease(t / 0.8)            # from top to bottom
    if t > 1.8:
        tt = PERIOD / 2 + 0.25 * math.sin((t - 1.8) * 3)
    dip, f = bounce(tt)
    pts = carrier(d, CX, GY, SC, dip=dip)
    ground(d, 120, 760, GY + 4)
    meter(d, f)
    force_arrows(d, pts, f)
    if t > 1.0:
        k = ease((t - 1.0) / 0.3)
        txt(d, (540, 440), "PUSH > WEIGHT", int(64 * (0.7 + 0.3 * k)), ORANGE, anchor="ma", sw=6)
    if t > 2.2:
        txt(d, (220, 1060), "HEAVIER", 56, ORANGE, anchor="ma", sw=6)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s4: top -> lighter ----------------
def s4(t, T):
    im, d = base(T)
    txt(d, (540, 345), "TOP OF THE BOUNCE", 62, CYAN, anchor="ma")
    tt = PERIOD / 2 + PERIOD / 2 * ease(t / 0.8)      # bottom -> top
    if t > 1.8:
        tt = PERIOD + 0.22 * math.sin((t - 1.8) * 3)
    dip, f = bounce(tt)
    pts = carrier(d, CX, GY, SC, dip=dip)
    ground(d, 120, 760, GY + 4)
    meter(d, f)
    force_arrows(d, pts, f)
    if t > 1.0:
        k = ease((t - 1.0) / 0.3)
        txt(d, (540, 440), "PUSH < WEIGHT", int(64 * (0.7 + 0.3 * k)), CYAN, anchor="ma", sw=6)
    if t > 2.4:
        txt(d, (220, 1060), "LIGHTER", 56, CYAN, anchor="ma", sw=6)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s5: roller coaster ----------------
def s5(t, T):
    im, d = base(T)
    txt(d, (540, 345), "ROLLER COASTER DROP", 60, PURPLE, anchor="ma")
    # track: hill
    def ty(x):
        return 900 - 330 * math.exp(-((x - 430) / 170) ** 2)
    pts = [(x, ty(x)) for x in range(90, 1000, 10)]
    d.line(pts, fill=WHITE, width=10)
    for x in range(110, 1000, 60):
        d.line([(x, ty(x)), (x, 1120)], fill=(60, 66, 92), width=5)
    ground(d, 90, 1000, 1120)
    L = S[5] - S[4]
    x = 160 + 680 * ease(t / (L - 0.2))
    y = ty(x)
    dx = 5
    ang = math.atan2(ty(x + dx) - ty(x - dx), 2 * dx)
    ca, sa = math.cos(ang), math.sin(ang)
    def rot(px, py):
        return (x + px * ca - py * sa, y + px * sa + py * ca)
    d.polygon([rot(-60, -10), rot(60, -10), rot(50, -70), rot(-50, -70)], fill=ORANGE, outline=BLACK)
    hx, hy = rot(0, -100)
    d.ellipse([hx - 24, hy - 24, hx + 24, hy + 24], fill=BG, outline=ORANGE, width=8)
    over = x > 470
    if over:
        txt(d, (540, 450), "STOMACH LIFT = LIGHTER", 50, CYAN, anchor="ma", sw=6)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s6: faster than free fall -> float off ----------------
def s6(t, T):
    im, d = base(T)
    txt(d, (540, 345), "FASTER THAN FREE FALL", 58, RED, anchor="ma")
    # adult drops fast; kid follows gravity only -> gap opens; hands off the feet
    k = ease(clamp((t - 0.5) / 0.9))
    dip = k
    lift = 0.0
    if t > 0.5:
        lift = 230 * k
    pts = carrier(d, CX, GY, SC, dip=dip, lift=lift, hold=False, hands_hi=0.0)
    ground(d, 120, 760, GY + 4)
    meter(d, 1 - AMP * 1.8 * k if t > 0.5 else 1.0)
    if t > 1.0:
        sx, sy = pts["sh_r"]
        txt(d, (sx + 90, sy - 40), "PUSH = 0", 48, RED, anchor="la", sw=6)
        # gap marker
        kx, ky = pts["kid_hip"]
        hx, hy = pts["head"]
        d.line([(kx - 150, ky + 10), (kx - 150, hy - 60 * SC)], fill=RED, width=6)
        txt(d, (kx - 165, (ky + hy) / 2 - 30), "GAP", 44, RED, anchor="ra", sw=5)
    if t > 2.0:
        txt(d, (60, 1000), "THEY", 54, WHITE, anchor="la", sw=6)
        txt(d, (60, 1065), "FLOAT OFF", 54, WHITE, anchor="la", sw=6)
    cur_caption(im, T)
    return im


# ---------------- s7: hold the feet -> loop ----------------
def s7(t, T):
    im, d = base(T)
    L = TOTAL - S[6]
    dip, f = bounce(t)
    pts = carrier(d, CX, GY, SC, dip=dip, hold=True)
    ground(d, 120, 760, GY + 4)
    meter(d, f)
    if t < L - 0.8:
        if t <= 1.5:
            txt(d, (540, 345), "HOLD THE FEET", 66, GREEN, anchor="ma")
        # highlight rings on the ankles
        k = 0.5 + 0.5 * math.sin(t * 8)
        for a in ("ankle_l", "ankle_r"):
            ax, ay = pts[a]
            r = 38 + 10 * k
            d.ellipse([ax - r, ay - r, ax + r, ay + r], outline=YEL, width=7)
        if t > 1.5:
            burst(d, 540, 440, clamp((t - 1.5) / 0.2), size=84)
    else:
        # loop frame = hook frame
        txt(d, (540, 330), HOOK, 72, YEL, anchor="ma", sw=8)
        burst(d, 540, 535, 1.0, size=80)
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
