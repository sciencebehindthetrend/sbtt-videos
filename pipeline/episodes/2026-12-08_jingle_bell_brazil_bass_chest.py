# Episode 2026-12-08 (TREND PHYSICS #14): "Jingle Bell Rock Brazil" dance (group Christmas routine to DJ Paul Bigata's
# Brazilian-funk remix; signature = arm cross in front of the chest, then a chest tap, side-to-side bounce)
# -> why you FEEL bass in your chest and why neighbours only hear the "boom".
# Physics: wavelength = speed of sound / frequency (343 m/s): a 50 Hz bass note ~6.9 m, a 3 kHz note ~11 cm.
# Walls (mass law) block high frequencies far better than low ones: low-frequency pressure shakes the whole wall,
# which re-radiates on the other side -> neighbours hear mostly bass. Strong low-frequency pressure waves make the
# chest wall and the air-filled lungs vibrate -> you feel bass in your body.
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
RED = (235, 50, 60)
BLUE = (70, 140, 255)
PURPLE = (180, 120, 255)
PANEL = (10, 12, 22)
EP = 14
BEAT = 60 / 130  # funk-ish tempo for the dance loop

CAPS = [
    "*Jingle* *Bell* *Rock* *Brazil:* cross, *tap.*",
    "Funk = deep *bass:* waves about *7* *meters* long.",
    "*High* notes? A few *centimeters.*",
    "Walls stop *short* waves. *Long* ones shake the wall and *pass* *through.*",
    "So the neighbors only hear: *boom,* *boom,* *boom.*",
    "Your *chest* is an air-filled *drum.* Bass makes it *vibrate.*",
    "You don't just *hear* the beat. You *feel* it. Cross, *tap!*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[2]), ("s3", S[2], S[3]), ("s4", S[3], S[4]),
          ("s5", S[4], S[5]), ("s6", S[5], S[6]), ("s7", S[6], TOTAL)]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL
HOOK = "Why do you FEEL it in your CHEST?"


def base(T):
    """Background; series banner 'TREND PHYSICS #14' only from 2 s on (retention rule)."""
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


# ---------- dancers (trend signature: arm cross -> chest tap -> bounce) ----------
def pose_at(t):
    """4-beat loop: cross (beats 0-1), tap (beat 2), bounce (beat 3)."""
    b = (t / BEAT) % 4
    if b < 2:
        return "cross", b
    if b < 3:
        return "tap", b - 2
    return "bounce", b - 3


def santa_hat(d, hx, hy, s):
    d.polygon([(hx - 52 * s, hy - 36 * s), (hx + 48 * s, hy - 40 * s), (hx + 70 * s, hy - 110 * s)], fill=RED, outline=BLACK)
    d.rounded_rectangle([hx - 58 * s, hy - 50 * s, hx + 56 * s, hy - 26 * s], radius=int(10 * s), fill=WHITE, outline=BLACK)
    d.ellipse([hx + 56 * s, hy - 126 * s, hx + 86 * s, hy - 96 * s], fill=WHITE, outline=BLACK)


def dancer(d, cx, cy, s, pose, col=WHITE, tap_k=0.0, sway=0.0):
    cx = cx + sway * 22 * s
    lw = max(4, int(13 * s))
    hx, hy = cx, cy - 255 * s
    d.ellipse([hx - 45 * s, hy - 45 * s, hx + 45 * s, hy + 45 * s], outline=col, width=lw)
    santa_hat(d, hx, hy, s)
    d.line([(cx, cy - 210 * s), (cx, cy)], fill=col, width=lw)
    for sg in (1, -1):
        d.line([(cx, cy), (cx + sg * 55 * s, cy + 150 * s)], fill=col, width=lw)
    sh = (cx, cy - 175 * s)
    if pose == "cross":
        for sg in (1, -1):
            el = (cx + sg * 75 * s, cy - 100 * s)
            hand = (cx - sg * 55 * s, cy - 150 * s)
            d.line([sh, el, hand], fill=col, width=lw, joint="curve")
    elif pose == "tap":
        el = (cx + 80 * s, cy - 85 * s)
        hand = (cx + 8 * s, cy - 145 * s)
        d.line([sh, el, hand], fill=col, width=lw, joint="curve")
        d.line([sh, (cx - 55 * s, cy - 90 * s), (cx - 75 * s, cy - 10 * s)], fill=col, width=lw, joint="curve")
        # impact rings from the chest
        if tap_k < 1:
            for r in (1, 2):
                rr = (30 + 45 * tap_k * r) * s
                d.ellipse([cx - rr, cy - 140 * s - rr, cx + rr, cy - 140 * s + rr], outline=YEL, width=max(3, int(6 * s)))
    else:
        for sg in (1, -1):
            d.line([sh, (cx + sg * 60 * s, cy - 95 * s), (cx + sg * 85 * s, cy - 20 * s)], fill=col, width=lw, joint="curve")


def trio(d, t, cy=1000, s=1.0, xs=(250, 540, 830), cols=(CYAN, WHITE, PINK)):
    pose, ph = pose_at(t)
    sway = math.sin(ph * math.pi) * (1 if int(t / BEAT / 4) % 2 == 0 else -1) if pose == "bounce" else 0.0
    for x, c in zip(xs, cols):
        dancer(d, x, cy, s, pose, col=c, tap_k=ph, sway=sway)
    return pose


def signature_tag(d, t, y=330):
    """'JINGLE BELL ROCK BRAZIL' tag with pulsing note."""
    k = 1 + 0.06 * abs(math.sin(t * math.pi / BEAT))
    txt(d, (540, y), "JINGLE BELL ROCK", int(64 * k), RED, anchor="ma", sw=7)
    txt(d, (540, y + 78), "BRAZIL", int(64 * k), GREEN, anchor="ma", sw=7)


def pose_label(d, pose, x=540, y=1200):
    lbl = {"cross": "CROSS", "tap": "TAP!", "bounce": ""}[pose]
    if lbl:
        txt(d, (x, y), lbl, 70, YEL, anchor="ma", sw=7)


def wave(d, x0, x1, yc, amp, wl, t, col, w=8, speed=300.0):
    pts = []
    n = max(40, int((x1 - x0) / 6))
    for j in range(n + 1):
        x = x0 + (x1 - x0) * j / n
        pts.append((x, yc + amp * math.sin(2 * math.pi * (x - x0 - speed * t) / wl)))
    d.line(pts, fill=col, width=w)


def speaker(d, x, y, s=1.0, pulse=0.0):
    d.rounded_rectangle([x - 90 * s, y - 150 * s, x + 90 * s, y + 150 * s], radius=int(20 * s), fill=PANEL, outline=WHITE, width=6)
    r = (62 + 8 * pulse) * s
    d.ellipse([x - r, y + 40 * s - r, x + r, y + 40 * s + r], fill=(40, 44, 70), outline=WHITE, width=5)
    d.ellipse([x - 18 * s, y + 22 * s, x + 18 * s, y + 58 * s], fill=WHITE)
    d.ellipse([x - 28 * s, y - 115 * s, x + 28 * s, y - 59 * s], outline=WHITE, width=4)


# ---------------- s1: hook ----------------
def s1(t, T):
    im, d = base(T)
    if t >= 2.0:
        signature_tag(d, t, y=330)
    else:
        signature_tag(d, t, y=250)
    pose = trio(d, t, cy=900, s=1.0)
    pose_label(d, pose, y=1085)
    txt(d, (540, 1205), HOOK, 52, YEL, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s2: bass = ~7 m wave ----------------
def s2(t, T):
    im, d = base(T)
    txt(d, (540, 345), "DEEP BASS (~50 Hz)", 60, PURPLE, anchor="ma")
    speaker(d, 150, 760, 0.8, pulse=abs(math.sin(t * 2 * math.pi * 2)))
    # the wave grows out of the speaker
    reach = 230 + 760 * ease(t / 0.9)
    wave(d, 230, reach, 760, 110, 750, t, PURPLE, w=10, speed=120)
    if t > 1.3:
        k = ease((t - 1.3) / 0.4)
        # one wavelength ruler
        x0, x1 = 230, 230 + 750 * k
        d.line([(x0, 960), (x1, 960)], fill=YEL, width=8)
        d.line([(x0, 935), (x0, 985)], fill=YEL, width=8)
        d.line([(x1, 935), (x1, 985)], fill=YEL, width=8)
        if k > 0.9:
            txt(d, (610, 990), "~7 m", 90, YEL, anchor="ma", sw=7)
    if t > 2.7:
        k2 = ease((t - 2.7) / 0.3)
        # 1.75 m person scale (1/4 of the ruler)
        px = 860
        sc = 0.5 * k2 + 0.01
        dancer(d, px, 1150, 0.42, "bounce", col=WHITE)
        txt(d, (450, 1110), "4x taller than you", int(44 * (0.7 + 0.3 * k2)), WHITE, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s3: high note = cm ----------------
def s3(t, T):
    im, d = base(T)
    txt(d, (540, 345), "HIGH NOTE (~3000 Hz)", 58, CYAN, anchor="ma")
    speaker(d, 150, 760, 0.8, pulse=abs(math.sin(t * 40)))
    reach = 230 + 760 * ease(t / 0.5)
    wave(d, 230, reach, 760, 50, 60, t, CYAN, w=6, speed=200)
    if t > 0.9:
        k = ease((t - 0.9) / 0.3)
        # zoom box on one wave
        d.rounded_rectangle([600, 860, 980, 1120], radius=20, fill=PANEL, outline=WHITE, width=5)
        wave(d, 630, 950, 960, 40 * k, 160, 0, CYAN, w=8, speed=0)
        d.line([(630, 1030), (790, 1030)], fill=YEL, width=7)
        txt(d, (790, 1045), "~11 cm", 56, YEL, anchor="ma", sw=6)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s4: wall blocks short waves, long ones pass ----------------
def s4(t, T):
    im, d = base(T)
    L = S[4] - S[3]
    txt(d, (540, 345), "THE WALL TEST", 62, YEL, anchor="ma")
    shake = 0.0
    if t > 1.5:
        shake = 8 * math.sin(t * 2 * math.pi * 3)
    wx = 560 + shake
    d.rectangle([wx - 40, 470, wx + 40, 1150], fill=(120, 110, 100), outline=BLACK, width=4)
    for yy in range(500, 1150, 60):
        d.line([(wx - 40, yy), (wx + 40, yy)], fill=(90, 80, 72), width=3)
    # short wave (top lane): hits the wall and stops
    k1 = ease(t / 0.7)
    wave(d, 80, 80 + (wx - 40 - 80) * k1, 640, 34, 55, t, CYAN, w=6, speed=200)
    if t > 0.8:
        txt(d, (780, 600), "X", 90, RED, anchor="mm", sw=7)
        txt(d, (840, 670), "blocked", 40, CYAN, anchor="ma", sw=5)
    # long wave (bottom lane): passes through, a bit weaker
    if t > 1.2:
        k2 = ease((t - 1.2) / 0.8)
        wave(d, 80, 80 + (wx - 40 - 80) * min(1, k2 * 1.6), 960, 100, 900, t, PURPLE, w=10, speed=250)
        if k2 > 0.6:
            wave(d, wx + 40, wx + 40 + 420 * ease((k2 - 0.6) / 0.4), 960, 70, 900, t, PURPLE, w=10, speed=250)
    if t > 2.6:
        txt(d, (540, 1160), "BASS GETS THROUGH", 60, PURPLE, anchor="ma", sw=7)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s5: neighbours hear boom boom boom ----------------
def s5(t, T):
    im, d = base(T)
    txt(d, (540, 345), "NEXT DOOR", 62, YEL, anchor="ma")
    # two rooms
    d.rectangle([60, 520, 1020, 1150], outline=WHITE, width=6)
    d.rectangle([520, 520, 560, 1150], fill=(120, 110, 100), outline=BLACK, width=3)
    # left: party trio (small) + speaker
    trio(d, t, cy=1030, s=0.42, xs=(150, 270, 390), cols=(CYAN, WHITE, PINK))
    speaker(d, 440, 700, 0.45, pulse=abs(math.sin(t * 2 * math.pi * 2)))
    # music notes blocked
    for j in range(3):
        nx = 300 + ((t * 160 + j * 70) % 200)
        txt(d, (nx, 600 - j * 20), "~", 40, CYAN, anchor="mm", sw=3)
    # right: neighbour lying awake + BOOMs
    nx0 = 790
    d.rounded_rectangle([620, 1030, 980, 1080], radius=10, fill=(90, 70, 140), outline=BLACK, width=3)
    d.ellipse([630, 975, 700, 1040], outline=WHITE, width=8)
    d.line([(700, 1010), (930, 1010)], fill=WHITE, width=10)
    booms = [0.35, 1.0, 1.65]
    for i, b0 in enumerate(booms):
        if t > b0:
            k = ease((t - b0) / 0.25)
            yy = 620 + i * 110
            txt(d, (nx0, yy), "BOOM", int(70 * (0.5 + 0.5 * k)), PURPLE, anchor="mm", sw=7)
    if t > 2.2:
        txt(d, (nx0, 940), "vocals? no.", 44, CYAN, anchor="mm", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s6: chest = air-filled drum ----------------
def s6(t, T):
    im, d = base(T)
    txt(d, (540, 345), "YOUR CHEST = A DRUM", 60, ORANGE, anchor="ma")
    vib = 0.0
    if t > 0.8:
        vib = 9 * math.sin(t * 2 * math.pi * 6)
    cx, cy = 540, 820
    # torso outline
    d.rounded_rectangle([cx - 230 - vib, cy - 260, cx + 230 + vib, cy + 280], radius=120, outline=WHITE, width=10)
    # lungs (air-filled)
    for sg in (1, -1):
        lx = cx + sg * 110
        d.ellipse([lx - 85 - vib / 2, cy - 200, lx + 85 + vib / 2, cy + 180], fill=(40, 90, 140), outline=CYAN, width=6)
    txt(d, (cx, cy - 10), "AIR", 54, CYAN, anchor="mm", sw=5)
    # incoming bass rings from left
    if t > 0.4:
        for j in range(3):
            ph = ((t - 0.4) * 0.9 + j / 3) % 1
            r = 80 + ph * 500
            d.arc([cx - 760 - r + 400, cy - r, cx - 760 + r + 400, cy + r], -40, 40, fill=PURPLE, width=8)
    if t > 2.0:
        # drum icon
        k = ease((t - 2.0) / 0.3)
        dx, dy = 790, 1150
        d.ellipse([dx - 90 * k, dy - 30 * k, dx + 90 * k, dy + 30 * k], fill=RED, outline=BLACK, width=3)
        d.rectangle([dx - 90 * k, dy, dx + 90 * k, dy + 80 * k], fill=RED, outline=BLACK, width=3)
        d.ellipse([dx - 90 * k, dy - 30 * k, dx + 90 * k, dy + 30 * k], fill=WHITE, outline=BLACK, width=3)
        txt(d, (400, 1150), "VIBRATES", 60, ORANGE, anchor="ma", sw=7)
    cur_caption(im, T)
    return im


# ---------------- s7: back to the dancers -> loop to s1 ----------------
def s7(t, T):
    im, d = base(T)
    L = TOTAL - S[6]
    signature_tag(d, t, y=330)
    pose = trio(d, t + 0.0, cy=900, s=1.0)
    if t < L - 0.9:
        # bass rings around everyone
        for j in range(2):
            ph = (t * 0.8 + j / 2) % 1
            r = 200 + ph * 400
            d.ellipse([540 - r, 900 - r * 0.6, 540 + r, 900 + r * 0.6], outline=PURPLE, width=5)
        pose_label(d, pose, y=1085)
        if t > 1.2:
            txt(d, (540, 1205), "YOU FEEL IT", 60, ORANGE, anchor="ma", sw=7)
    else:
        txt(d, (540, 1205), HOOK, 52, YEL, anchor="ma", sw=7)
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
