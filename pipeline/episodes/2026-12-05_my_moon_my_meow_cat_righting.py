# Episode 2026-12-05 (TREND PHYSICS #11): "My moon my meow" cat trend -> how a falling cat lands on its feet
# (cat righting reflex: starts with zero angular momentum, bends in the middle, tuck-and-turn: tucked half has a
#  small moment of inertia and turns a lot, extended half counter-rotates a little; then swap; total spin stays 0,
#  like a skater pulling in their arms). Run from a work dir containing timing.json.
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
FUR = (255, 160, 60)
FUR_D = (200, 100, 30)
BELLY = (255, 225, 180)
EP = 11

CAPS = [
    "*\"My* *moon,* *my* *meow!\"* How does a falling cat land on its *feet?*",
    "Upside down, *zero* *spin.* Spin can't appear from *nowhere.*",
    "It *bends* in the middle and turns each half *separately.*",
    "Front legs *tucked:* spins *fast.* Back legs *out:* barely moves.",
    "Then it *swaps,* and the back half *catches* *up.*",
    "Total spin stays *zero.* Same trick as a *skater.*",
    "*Feet* *down!* Don't test it on your cat. *\"My* *moon,* *my* *meow!\"*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[2]), ("s3", S[2], S[3]), ("s4", S[3], S[4]),
          ("s5", S[4], S[5]), ("s6", S[5], S[6]), ("s7", S[6], TOTAL)]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def base(T):
    """Background; series banner 'TREND PHYSICS #11' only from 2 s on (retention rule)."""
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
    t_in = -1.0 if i == 0 else S[i] - 0.1          # first caption fully visible on frame 0
    caption(im, CAPS[i], t_in, T, y=1380, size=56, maxw=800)


def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)


def note(d, x, y, s=1.0, col=YEL):
    """Hand-drawn music note (Poppins has no music glyph)."""
    d.ellipse([x - 16 * s, y - 11 * s, x + 16 * s, y + 11 * s], fill=col, outline=BLACK, width=3)
    d.line([(x + 14 * s, y), (x + 14 * s, y - 60 * s)], fill=col, width=int(7 * s))
    d.line([(x + 14 * s, y - 60 * s), (x + 36 * s, y - 44 * s)], fill=col, width=int(7 * s))


def signature(d, t, t_in=0.0, y=330, notes=True):
    """The trend's signature: the meowing 'My moon, my meow' audio -> big on-screen line + floating notes."""
    if t < t_in:
        return
    k = ease((t - t_in) / 0.3) if t_in > -0.5 else 1.0
    sz = int(76 * (0.85 + 0.15 * k))
    txt(d, (540, y), "\"MY MOON,", sz, WHITE, anchor="ma", sw=8)
    txt(d, (540, y + 86), "MY MEOW!\"", sz, YEL, anchor="ma", sw=8)
    if notes:
        for j, (nx, ph) in enumerate([(150, 0.0), (930, 1.3), (230, 2.4), (860, 3.1)]):
            yy = y + 60 + 30 * math.sin(t * 3 + ph) + (j // 2) * 90
            note(d, nx, yy, 0.9 + 0.15 * math.sin(t * 4 + ph), [YEL, PINK, CYAN, GREEN][j])


# ---------------- the cat (side view, head to the right) ----------------
# Each half has its own roll angle phi about the spine (0 = feet down, pi = feet up). In side view the
# 'down' direction of that half projects to screen-y = cos(phi). Legs: tucked (short) or extended (long).

def _rot(p, a):
    c, s = math.cos(a), math.sin(a)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)


def cat(im, cx, cy, sc=1.0, phi_f=0.0, phi_b=0.0, tuck_f=0.0, tuck_b=0.0, bend=0.0,
        out_f=None, out_b=None, tail=True):
    d = ImageDraw.Draw(im)
    halves = []
    for side, phi, tuck, outl in (("b", phi_b, tuck_b, out_b), ("f", phi_f, tuck_f, out_f)):
        sgn = 1 if side == "f" else -1
        ang = -sgn * bend                      # V-bend: both halves tilt down toward the waist
        c = math.cos(phi)
        halves.append((side, sgn, ang, c, math.sin(phi), tuck, outl))

    def P(sgn, ang, lx, ly):
        x, y = _rot((sgn * lx, ly), sgn * ang if False else ang)
        return (cx + x * sc, cy + y * sc)

    def legs(side, sgn, ang, c, tuck, front_layer):
        L = 120 * (1 - 0.65 * tuck)
        for k, off in enumerate((55, 105)):
            hip = P(sgn, ang, off, 40 * c)
            if tuck > 0.5:
                # folded: paw pulled toward the chest
                knee = P(sgn, ang, off + 30 * (1 if side == "f" else -1) * 0.5, (40 + L * 0.8) * c)
                paw = P(sgn, ang, off - 25, (40 + L * 0.5) * c)
            else:
                knee = P(sgn, ang, off + 10, (40 + L * 0.55) * c)
                paw = P(sgn, ang, off + 18 + k * 6, (40 + L) * c)
            col = FUR if front_layer else FUR_D
            d.line([hip, knee, paw], fill=BLACK, width=int(30 * sc), joint="curve")
            d.line([hip, knee, paw], fill=col, width=int(22 * sc), joint="curve")
            d.ellipse([paw[0] - 15 * sc, paw[1] - 12 * sc, paw[0] + 15 * sc, paw[1] + 12 * sc], fill=BELLY, outline=BLACK, width=3)

    # back legs layer (legs on the far side)
    for (side, sgn, ang, c, s, tuck, outl) in halves:
        if s < 0:
            legs(side, sgn, ang, c, tuck, False)
    # tail (on back half)
    for (side, sgn, ang, c, s, tuck, outl) in halves:
        if side == "b" and tail:
            pts = [P(sgn, ang, 140, -10 * c), P(sgn, ang, 200, -40 * c), P(sgn, ang, 235, -95 * c), P(sgn, ang, 225, -140 * c)]
            d.line(pts, fill=BLACK, width=int(30 * sc), joint="curve")
            d.line(pts, fill=FUR, width=int(22 * sc), joint="curve")
    # bodies
    for (side, sgn, ang, c, s, tuck, outl) in halves:
        poly = []
        for i in range(25):
            a = math.pi * i / 24
            lx = 10 + 140 * math.sin(a) ** 0.8
            ly = 62 * math.cos(a) * (1 if True else 1)
            poly.append((lx, -ly))
        # ellipse-ish half body from waist (x=0) to shoulder/hip (x~150)
        body = [P(sgn, ang, 0, -62)] + [P(sgn, ang, 10 + 140 * math.sin(math.pi * i / 24), -62 * math.cos(math.pi * i / 24)) for i in range(25)] + [P(sgn, ang, 0, 62)]
        d.polygon(body, fill=FUR, outline=outl or BLACK, width=6 if outl else 4)
        # belly side (direction +c) / back stripe side (-c)
        bl = [P(sgn, ang, 15 + 115 * u, 50 * c) for u in (0, 0.33, 0.66, 1.0)]
        d.line(bl, fill=BELLY, width=int(max(4, 22 * abs(c)) * sc), joint="curve")
        for j in range(3):
            x0 = 30 + 40 * j
            d.line([P(sgn, ang, x0, -55 * c), P(sgn, ang, x0 + 12, -20 * c)], fill=FUR_D, width=int(9 * sc))
    # head (front half)
    for (side, sgn, ang, c, s, tuck, outl) in halves:
        if side == "f":
            hc = P(sgn, ang, 190, -30 * c)
            r = 62 * sc
            # ears point 'up' for this half: -c direction
            for ex in (-28, 22):
                base1 = P(sgn, ang, 190 + ex - 18, -30 * c - 45 * c)
                base2 = P(sgn, ang, 190 + ex + 18, -30 * c - 45 * c)
                tip = P(sgn, ang, 190 + ex, -30 * c - 100 * c)
                d.polygon([base1, tip, base2], fill=FUR, outline=BLACK)
            d.ellipse([hc[0] - r, hc[1] - r, hc[0] + r, hc[1] + r], fill=FUR, outline=outl or BLACK, width=6 if outl else 4)
            # face: eye + nose, flips with the roll
            e = P(sgn, ang, 210, -45 * c)
            d.ellipse([e[0] - 10 * sc, e[1] - 13 * sc, e[0] + 10 * sc, e[1] + 13 * sc], fill=(40, 200, 120), outline=BLACK, width=3)
            d.ellipse([e[0] - 3 * sc, e[1] - 9 * sc, e[0] + 3 * sc, e[1] + 9 * sc], fill=BLACK)
            n = P(sgn, ang, 248, -15 * c)
            d.ellipse([n[0] - 9 * sc, n[1] - 7 * sc, n[0] + 9 * sc, n[1] + 7 * sc], fill=PINK, outline=BLACK, width=2)
            for wy in (-6, 6):
                w0 = P(sgn, ang, 240, (-12 + wy) * c)
                w1 = P(sgn, ang, 300, (-12 + wy * 3) * c)
                d.line([w0, w1], fill=WHITE, width=3)
    # near-side legs
    for (side, sgn, ang, c, s, tuck, outl) in halves:
        if s >= 0:
            legs(side, sgn, ang, c, tuck, True)


def gauge(d, x, y, r, phi, col, label):
    """End-on view of one half: a disc with a 'feet' marker; phi=0 means feet pointing down."""
    d.ellipse([x - r, y - r, x + r, y + r], fill=(22, 28, 48), outline=col, width=6)
    a = math.pi / 2 + phi                       # screen angle of the feet direction
    px, py = x + r * 0.8 * math.cos(a), y + r * 0.8 * math.sin(a)
    d.line([(x, y), (px, py)], fill=col, width=8)
    d.ellipse([px - 13, py - 13, px + 13, py + 13], fill=BELLY, outline=BLACK, width=3)
    txt(d, (x, y + r + 12), label, 34, col, anchor="ma", sw=4)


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


# ---------------- s1: hook — upside-down cat falling, signature + question; quick flip preview ----------------
def s1(t, T):
    im, d = base(T)
    signature(d, t, -1.0, y=330)
    # falls from y=640 to 900 while flipping over (preview of the trick), then hangs with a "?"
    u = clamp((t - 0.5) / 2.2)
    cy = 830 + 150 * u * u
    phi = math.pi * (1 - ease(clamp((t - 1.0) / 1.4)))
    cat(im, 520, cy, sc=1.25, phi_f=phi, phi_b=phi * (0.6 + 0.4 * (phi / math.pi)), tuck_f=0.2, tuck_b=0.2)
    d = ImageDraw.Draw(im)
    if t > 2.6:
        kk = ease((t - 2.6) / 0.3)
        txt(d, (880, 700), "?", int(200 * kk) + 1, PINK, anchor="mm", sw=9)
    # motion lines
    for j in range(4):
        x = 360 + 100 * j
        if t > 1.6:
            d.line([(x, cy - 300 - 30 * ((t * 3 + j) % 1)), (x, cy - 230)], fill=(90, 100, 140), width=5)
    cur_caption(im, T)
    return im


# ---------------- s2: upside down, spin = 0, can't push on air ----------------
def s2(t, T):
    im, d = base(T)
    txt(d, (540, 345), "STARTING POINT", 58, CYAN, anchor="ma")
    cat(im, 520, 740, sc=1.15, phi_f=math.pi, phi_b=math.pi)
    d = ImageDraw.Draw(im)
    L = S[2] - S[1]
    if t > 0.6:
        kk = ease((t - 0.6) / 0.3)
        d.rounded_rectangle([250, 960, 830, 1070], radius=30, fill=(10, 12, 22), outline=YEL, width=5)
        txt(d, (540, 975), "SPIN = 0", int(72 * (0.7 + 0.3 * kk)), YEL, anchor="ma", sw=6)
    if t > L * 0.5:
        # nothing to push on: air + crossed-out push arrow
        for j in range(6):
            ax = 200 + 130 * j + 20 * math.sin(t * 2 + j)
            d.arc([ax - 30, 1110, ax + 30, 1150], 200, 340, fill=(120, 140, 190), width=4)
        arrow(d, (360, 1185), (720, 1185), GREEN, w=10)
        d.line([(480, 1140), (600, 1230)], fill=PINK, width=14)
        d.line([(600, 1140), (480, 1230)], fill=PINK, width=14)
        txt(d, (780, 1165), "air", 40, WHITE, anchor="la", sw=4)
    cur_caption(im, T)
    return im


# ---------------- s3: bends in the middle -> two halves ----------------
def s3(t, T):
    im, d = base(T)
    txt(d, (540, 345), "TWO HALVES", 62, CYAN, anchor="ma")
    b = 0.32 * ease(t / 0.9)
    split = t > 1.2
    cat(im, 540, 760, sc=1.15, phi_f=math.pi, phi_b=math.pi, bend=b,
        out_f=CYAN if split else None, out_b=PINK if split else None)
    d = ImageDraw.Draw(im)
    if split:
        txt(d, (750, 1010), "front", 48, CYAN, anchor="ma", sw=5)
        txt(d, (330, 1010), "back", 48, PINK, anchor="ma", sw=5)
    if t > 0.5:
        d.ellipse([528, 735, 552, 759], fill=YEL, outline=BLACK, width=3)
        txt(d, (540, 880), "bend", 44, YEL, anchor="ma", sw=5)
    if t > 2.1:
        gauge(d, 330, 1150, 62, math.pi, PINK, "")
        gauge(d, 750, 1150, 62, math.pi, CYAN, "")
    cur_caption(im, T)
    return im


# ---------------- tuck-and-turn phases ----------------
# phase 1 (s4): front tucked turns +200 deg, back extended turns -20 deg  (opposite, much less)
# phase 2 (s5): back tucked turns +200 deg, front extended turns -20 deg  -> both end at 0 (feet down)
P1F, P1B = math.radians(200), math.radians(-20)


def s4(t, T):
    im, d = base(T)
    txt(d, (540, 345), "STEP 1", 62, CYAN, anchor="ma")
    L = S[4] - S[3]
    u = ease(clamp((t - 0.4) / (L - 1.2)))
    pf = math.pi - P1F * u
    pb = math.pi - P1B * u
    cat(im, 540, 750, sc=1.1, phi_f=pf, phi_b=pb, tuck_f=1.0, tuck_b=0.0, bend=0.3, out_f=CYAN, out_b=PINK)
    d = ImageDraw.Draw(im)
    gauge(d, 330, 1080, 62, pb, PINK, "back: a little")
    gauge(d, 750, 1080, 62, pf, CYAN, "front: a lot")
    if t > 0.3:
        tag = "legs tucked" if t < L * 0.55 else "small = fast"
        txt(d, (800, 450), tag, 42, CYAN, anchor="ma", sw=4)
    if t > L * 0.45:
        tag2 = "legs out" if t < L * 0.8 else "big = slow"
        txt(d, (270, 450), tag2, 42, PINK, anchor="ma", sw=4)
    cta(im, T)
    cur_caption(im, T)
    return im


def s5(t, T):
    im, d = base(T)
    txt(d, (540, 345), "STEP 2: SWAP", 62, CYAN, anchor="ma")
    L = S[5] - S[4]
    u = ease(clamp((t - 0.3) / (L - 0.8)))
    pf0, pb0 = math.pi - P1F, math.pi - P1B
    pf = pf0 + math.radians(20) * u          # front extended: back-turns a little to 0
    pb = pb0 - math.radians(200) * u         # back tucked: catches up to 0
    cat(im, 540, 750, sc=1.1, phi_f=pf, phi_b=pb, tuck_f=0.0, tuck_b=1.0, bend=0.3 * (1 - 0.6 * u), out_f=CYAN, out_b=PINK)
    d = ImageDraw.Draw(im)
    gauge(d, 330, 1080, 62, pb, PINK, "back: a lot")
    gauge(d, 750, 1080, 62, pf, CYAN, "front: a little")
    if t > 0.3:
        txt(d, (270, 450), "now tucked", 42, PINK, anchor="ma", sw=4)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s6: total spin zero + skater ----------------
def skater(d, cx, cy, arms_in, ang):
    col = WHITE
    d.ellipse([cx - 30, cy - 230, cx + 30, cy - 170], outline=col, width=9)
    d.line([(cx, cy - 170), (cx, cy - 20)], fill=col, width=12)
    d.line([(cx, cy - 20), (cx - 10, cy + 120)], fill=col, width=11)
    d.line([(cx, cy - 20), (cx + 40, cy + 60), (cx + 6, cy + 90)], fill=col, width=11)
    d.line([(cx - 40, cy + 124), (cx + 30, cy + 124)], fill=CYAN, width=6)
    reach = 40 if arms_in else 150
    sw = math.cos(ang)
    d.line([(cx, cy - 140), (cx + reach * sw, cy - 120)], fill=col, width=10)
    d.line([(cx, cy - 140), (cx - reach * sw, cy - 120)], fill=col, width=10)


def s6(t, T):
    im, d = base(T)
    L = S[6] - S[5]
    txt(d, (540, 345), "TOTAL SPIN", 62, CYAN, anchor="ma")
    # left: + and - spins cancel
    arrow(d, (130, 560), (430, 560), CYAN, w=12)
    arrow(d, (430, 650), (230, 650), PINK, w=12)
    txt(d, (110, 470), "front +", 40, CYAN, anchor="la", sw=4)
    txt(d, (110, 690), "back -", 40, PINK, anchor="la", sw=4)
    if t > 0.8:
        kk = ease((t - 0.8) / 0.3)
        txt(d, (280, 780), "= 0", int(90 * (0.6 + 0.4 * kk)), YEL, anchor="ma", sw=7)
    # right: skater — arms out = slow, arms in = fast
    if t > L * 0.4:
        arms_in = t > L * 0.65
        spd = 14 if arms_in else 3.5
        skater(d, 730, 760, arms_in, t * spd)
        txt(d, (700, 980), "arms in = FAST" if arms_in else "arms out = slow", 42, GREEN if arms_in else WHITE, anchor="ma", sw=4)
        # spin marks
        for j in range(3):
            a0 = (t * spd * 40 + j * 120) % 360
            d.arc([590, 540, 870, 640], a0, a0 + 50, fill=YEL, width=5)
    if t > 0.3:
        d.rounded_rectangle([170, 1080, 910, 1200], radius=30, fill=(10, 12, 22), outline=GREEN, width=4)
        txt(d, (540, 1098), "tucked = turns fast", 44, GREEN, anchor="ma", sw=4)
    cur_caption(im, T)
    return im


# ---------------- s7: lands feet down + signature again -> loops into s1 ----------------
def s7(t, T):
    im, d = base(T)
    L = TOTAL - S[6]
    signature(d, t, 1.6, y=330)
    gy = 1080
    u = clamp(t / 0.6)
    cy = 820 + (gy - 120 - 820) * ease(u)
    squash = 0.0
    cat(im, 520, cy, sc=1.15, phi_f=0.0, phi_b=0.0, tuck_f=0.0, tuck_b=0.0)
    d = ImageDraw.Draw(im)
    d.line([(120, gy + 30), (960, gy + 30)], fill=(120, 130, 170), width=8)
    if 0.0 < t < 1.6:
        kk = ease((t - 0.4) / 0.3)
        if t > 0.4:
            txt(d, (540, 420), "FEET DOWN!", int(90 * (0.6 + 0.4 * kk)), GREEN, anchor="ma", sw=8)
    if t > 0.9:
        d.rounded_rectangle([210, 1160, 870, 1240], radius=26, fill=(10, 12, 22), outline=PINK, width=4)
        txt(d, (540, 1172), "don't test it on your cat", 40, PINK, anchor="ma", sw=4)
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
