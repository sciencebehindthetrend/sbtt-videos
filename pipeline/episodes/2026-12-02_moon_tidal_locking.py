# Episode 2026-12-02: "My Moon My Man" trend -> tidal locking (why the Moon always shows the same face)
import os, sys, math, json, random
sys.path.insert(0, '/home/claude/sbtt-videos/pipeline')
import sbtt_style as R
from PIL import Image, ImageDraw, ImageFilter

W, H, FPS = R.W, R.H, R.FPS
WHITE, YEL, PINK, CYAN, ORANGE, GREEN, BG = R.WHITE, R.YEL, R.PINK, R.CYAN, R.ORANGE, R.GREEN, R.BG
font, ease, clamp, arrow, caption = R.font, R.ease, R.clamp, R.arrow, R.caption
TM = json.load(open("timing.json"))
S = [l["start"] for l in TM["lines"]]
TOTAL = TM["total"]
BLACK = (0, 0, 0)

CAPS = [
    "*My* *moon...* *my* *maaaaan.* Everyone's posting it. But the real Moon is *more* *loyal.*",
    "It always shows us the *exact* *same* *face.*",
    "Yet it *does* *spin:* one turn per orbit, about *27* *days.*",
    "No coincidence. Earth's gravity stretches the Moon into a *bulge.*",
    "It used to spin *faster,* dragging the bulge *off* *the* *line.*",
    "Earth's pull on that bulge acted like a *brake.*",
    "Until spin matched orbit: *tidal* *locking.*",
    "The far side isn't dark. It gets *just* *as* *much* *sunlight.*",
    "Plot twist: the Moon drifts away about *3.8* *cm* every year.",
    "Loyal, but slowly leaving. *My* *moon...* *my* *maaaaan.*",
    "Follow for the science behind the *next* *trend.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[3]), ("s3", S[3], S[7]), ("s4", S[7], S[8]),
          ("s5", S[8], S[9]), ("s5b", S[9], S[10]), ("s6", S[10], TOTAL)]

def cur_caption(im, T):
    i = max(j for j in range(len(S)) if S[j] - 0.1 <= T) if T >= S[0] - 0.1 else None
    if i is not None:
        caption(im, CAPS[i], S[i] - 0.1, T, y=1380, size=58)

def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)

def heart(d, cx, cy, s, col):
    pts = []
    for i in range(60):
        a = 2 * math.pi * i / 60
        x = 16 * math.sin(a) ** 3
        y = 13 * math.cos(a) - 5 * math.cos(2 * a) - 2 * math.cos(3 * a) - math.cos(4 * a)
        pts.append((cx + x * s, cy - y * s))
    d.polygon(pts, fill=col)

# ---------- sprites ----------
def make_moon(r, marker=True):
    sz = 2 * r + 8
    im = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = sz / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=(196, 198, 206, 255), outline=(240, 240, 248, 255), width=max(2, r // 40))
    rr = random.Random(5)
    for _ in range(14):
        a = rr.uniform(0, 2 * math.pi); dist = rr.uniform(0, r * 0.72); cr = rr.uniform(r * 0.06, r * 0.17)
        x, y = c + dist * math.cos(a), c + dist * math.sin(a)
        d.ellipse([x - cr, y - cr, x + cr, y + cr], fill=(150, 152, 164, 255))
        d.arc([x - cr, y - cr, x + cr, y + cr], 200, 20, fill=(120, 122, 134, 255), width=max(1, r // 50))
    if marker:  # near-side marker on the LEFT edge (angle 180 deg)
        heart(d, c - r * 0.6, c, r / 75, PINK + (255,))
    return im

def make_earth(r):
    sz = 2 * r + 8
    im = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = sz / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=(40, 110, 220, 255), outline=(150, 210, 255, 255), width=max(2, r // 30))
    mask = Image.new("L", (sz, sz), 0); ImageDraw.Draw(mask).ellipse([c - r, c - r, c + r, c + r], fill=255)
    land = Image.new("RGBA", (sz, sz), (0, 0, 0, 0)); ld = ImageDraw.Draw(land)
    for (dx, dy, a, b) in [(-0.35, -0.3, 0.38, 0.28), (0.25, 0.15, 0.3, 0.45), (-0.1, 0.45, 0.25, 0.15), (0.4, -0.45, 0.2, 0.15)]:
        x, y = c + dx * r, c + dy * r
        ld.ellipse([x - a * r, y - b * r, x + a * r, y + b * r], fill=(70, 190, 110, 255))
    im.paste(land, (0, 0), Image.composite(land, Image.new("RGBA", (sz, sz)), mask).split()[3])
    return im

def paste_c(im, spr, cx, cy, ang=0.0, sx=1.0, sy=1.0):
    s = spr
    if sx != 1.0 or sy != 1.0:
        s = s.resize((max(1, int(s.width * sx)), max(1, int(s.height * sy))), Image.LANCZOS)
    if ang:
        s = s.rotate(ang, resample=Image.BICUBIC, expand=True)
    im.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)

MOON_BIG = make_moon(230); MOON_M = make_moon(110); MOON_S = make_moon(60); MOON_XS = make_moon(70)
MOON_PLAIN = make_moon(110, marker=False)
EARTH_BIG = make_earth(230); EARTH_M = make_earth(130); EARTH_S = make_earth(95)

def stars(d, seed=3, n=70, y0=330, y1=1300):
    rr = random.Random(seed)
    for _ in range(n):
        x, y = rr.uniform(40, W - 40), rr.uniform(y0, y1); s = rr.choice([2, 2, 3, 4])
        d.ellipse([x - s, y - s, x + s, y + s], fill=(200, 205, 230))

# ---------- signature: 2-slide swipe with stretched text ----------
CARD_X0, CARD_Y0, CARD_W, CARD_H = 90, 340, 900, 960
def swipe_strip(moon_spr, earth_spr, moon_scale=1.0):
    strip = Image.new("RGB", (CARD_W * 2, CARD_H), (20, 22, 40)); d = ImageDraw.Draw(strip)
    # slide 1 background: night sky, slide 2: soft pink
    d.rectangle([0, 0, CARD_W, CARD_H], fill=(16, 20, 44))
    d.rectangle([CARD_W, 0, 2 * CARD_W, CARD_H], fill=(60, 28, 64))
    rr = random.Random(9)
    for _ in range(60):
        x, y = rr.uniform(0, 2 * CARD_W), rr.uniform(0, CARD_H * 0.75); s = rr.choice([2, 3])
        d.ellipse([x - s, y - s, x + s, y + s], fill=(210, 210, 240))
    paste_c(strip, moon_spr, CARD_W / 2, 380, sx=moon_scale, sy=moon_scale)
    paste_c(strip, earth_spr, CARD_W * 1.5, 380)
    d.text((CARD_W / 2, 690), "(pic of you)", font=font(40, False), fill=(190, 190, 215), anchor="mm")
    d.text((CARD_W * 1.5, 690), "(pic of your person)", font=font(40, False), fill=(230, 190, 215), anchor="mm")
    # stretched text spanning both slides
    s = "MY MOON, MY MAAAAAAAAAN"
    size = 130
    while d.textlength(s, font=font(size)) > 2 * CARD_W - 120:
        size -= 2
    f = font(size)
    tw = d.textlength(s, font=f)
    x = (2 * CARD_W - tw) / 2
    d.text((x, 780), s, font=f, fill=WHITE, stroke_width=8, stroke_fill=BLACK)
    return strip

def draw_swipe(im, strip, k):
    """k=0 shows slide 1, k=1 shows slide 2."""
    off = int(k * CARD_W)
    view = strip.crop((off, 0, off + CARD_W, CARD_H))
    mask = Image.new("L", (CARD_W, CARD_H), 0); ImageDraw.Draw(mask).rounded_rectangle([0, 0, CARD_W - 1, CARD_H - 1], radius=40, fill=255)
    im.paste(view, (CARD_X0, CARD_Y0), mask)
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([CARD_X0, CARD_Y0, CARD_X0 + CARD_W, CARD_Y0 + CARD_H], radius=40, outline=WHITE, width=4)
    # slide dots
    for i in range(2):
        on = (k < 0.5) == (i == 0)
        cx = 540 - 22 + 44 * i
        d.ellipse([cx - 10, CARD_Y0 + CARD_H - 40, cx + 10, CARD_Y0 + CARD_H - 20], fill=WHITE if on else (110, 110, 130))

STRIP1 = None; STRIP2 = None

def s1(t, T):
    global STRIP1
    if STRIP1 is None:
        STRIP1 = swipe_strip(MOON_M, EARTH_S)
    im, d = R.base()
    # swipe during "my maaaaan" (~0.75-1.6 s), then hold, then swipe back for the "loyal" hint
    k = ease((t - 0.75) / 0.8)
    draw_swipe(im, STRIP1, k)
    d = ImageDraw.Draw(im)
    if t > 1.7:
        k2 = ease((t - 1.7) / 0.4)
        heart(d, 540, 570 - 30 * k2, 4 * k2, PINK)
    cur_caption(im, T)
    return R.fade(im, t, 99, fin=0.12)

# ---------- s2: orbit, same face ----------
EC = (540, 800); ORB = 320
OMEGA = 2 * math.pi / 6.0  # visual: one orbit per 6 s
def s2(t, T):
    im, d = R.base()
    stars(d)
    d.ellipse([EC[0] - ORB, EC[1] - ORB, EC[0] + ORB, EC[1] + ORB], outline=(90, 100, 140), width=4)
    paste_c(im, EARTH_M, *EC)
    d = ImageDraw.Draw(im)
    th = -OMEGA * t + math.pi * 0.15  # CCW on screen
    mx, my = EC[0] + ORB * math.cos(th), EC[1] + ORB * math.sin(th)
    # moon sprite marker points left (180deg). Needs to point to Earth: direction angle = th+pi
    ang_screen = -math.degrees(th)  # PIL rotate is CCW in screen; marker currently at 180deg
    for yy in range(0, 1):
        pass
    # dashed line moon -> earth
    n = 14
    for i in range(n):
        if i % 2 == 0:
            a, b = i / n, (i + 1) / n
            d.line([(mx + (EC[0] - mx) * a, my + (EC[1] - my) * a), (mx + (EC[0] - mx) * b, my + (EC[1] - my) * b)], fill=PINK, width=4)
    paste_c(im, MOON_XS, mx, my, ang=ang_screen)
    d = ImageDraw.Draw(im)
    txt(d, (540, 380), "SEEN FROM ABOVE", 52, CYAN, anchor="ma")
    Tl2 = S[2] - S[1]
    if t < Tl2:
        if t > 0.6:
            txt(d, (540, 1180), "same face always toward Earth", 46, PINK, anchor="ma")
    else:
        k = ease((t - Tl2) / 0.5)
        txt(d, (540, 1180), "1 SPIN = 1 ORBIT", int(64 * (0.8 + 0.2 * k)), YEL, anchor="ma", sw=6)
        if t > Tl2 + 2.6:
            txt(d, (540, 1262), "about 27 days each", 44, WHITE, anchor="ma")
    cur_caption(im, T)
    return im

# ---------- s3: tidal bulge & braking ----------
E3 = (230, 820); M3 = (700, 820)
def s3(t, T):
    im, d = R.base()
    stars(d, seed=7, n=40)
    paste_c(im, EARTH_M, *E3)
    d = ImageDraw.Draw(im)
    txt(d, E3, "EARTH", 40, WHITE, anchor="mm")
    L4 = S[4] - S[3]; L5 = S[5] - S[3]; L6 = S[6] - S[3]
    # bulge strength (stretch)
    st = ease(t / 1.6) if t < L4 else 1.0
    sx, sy = 1.0 + 0.32 * st, 1.0 - 0.14 * st
    # bulge offset angle (deg, positive = rotated CCW on screen) and spin phase
    if t < L4:
        off = 0.0; spin_rate = 0.0
    elif t < L5:
        off = 28 * ease((t - L4) / 1.2); spin_rate = 1.0
    elif t < L6:
        u = clamp((t - L5) / (L6 - L5)); off = 28 * (1 - 0.6 * u); spin_rate = 1.0 - 0.6 * u
    else:
        u = ease((t - L6) / 1.0); off = 11 * (1 - u); spin_rate = 0.4 * (1 - u)
    # surface (craters) rotates with spin; bulge shape stays near the line
    spin_ang = 0.0
    if t >= L4:
        # integrate approx: angle grows with rate
        tt = t - L4
        spin_ang = 140 * tt if t < L5 else 140 * (L5 - L4) + 140 * (t - L5) * (1 - 0.3 * clamp((t - L5) / (L6 - L5)))
        if t >= L6:
            spin_ang = 140 * (L5 - L4) + 140 * (L6 - L5) * 0.7 + 40 * min(1.0, t - L6)
    spr = MOON_PLAIN.rotate(spin_ang, resample=Image.BICUBIC)
    paste_c(im, spr, M3[0], M3[1], ang=off, sx=sx, sy=sy)
    d = ImageDraw.Draw(im)
    # Earth-Moon line
    for x in range(E3[0] + 150, M3[0] + 300, 36):
        d.line([(x, M3[1]), (x + 18, M3[1])], fill=CYAN, width=4)
    txt(d, (540, 380), "TIDAL BULGE", 56, ORANGE, anchor="ma")
    d.text((540, 450), "(exaggerated)", font=font(36, False), fill=(170, 175, 200), anchor="ma")
    a = math.radians(off)
    half = 110 * sx
    near = (M3[0] - half * math.cos(a), M3[1] + half * math.sin(a))
    far = (M3[0] + half * math.cos(a), M3[1] - half * math.sin(a))
    if st > 0.5 and t < L4:
        arrow(d, (near[0] + 40, near[1]), (near[0] - 50, near[1]), ORANGE, w=10, head=30)
        arrow(d, (far[0] - 40, far[1]), (far[0] + 50, far[1]), ORANGE, w=10, head=30)
        txt(d, (M3[0], 1010), "stretched toward Earth", 42, ORANGE, anchor="ma")
    if t >= L4:
        # bulge axis
        d.line([near, far], fill=ORANGE, width=6)
        d.ellipse([near[0] - 14, near[1] - 14, near[0] + 14, near[1] + 14], fill=ORANGE)
        # spin arrow (CCW on screen) above the moon
        if spin_rate > 0.05:
            r = 175
            d.arc([M3[0] - r, M3[1] - r, M3[0] + r, M3[1] + r], 200, 300, fill=GREEN, width=10)
            p = (M3[0] + r * math.cos(math.radians(200)), M3[1] + r * math.sin(math.radians(200)))
            d.polygon([(p[0] - 22, p[1] - 14), (p[0] + 20, p[1] - 14), (p[0] - 2, p[1] + 24)], fill=GREEN)
            txt(d, (M3[0] + 60, M3[1] - 250), "spin", 44, GREEN, anchor="ma")
        if t < L5 and t > L4 + 1.0:
            txt(d, (M3[0], 1040), "bulge dragged off the line", 42, ORANGE, anchor="ma")
    if L5 <= t < L6 + 0.3:
        # Earth's pull on near bulge (toward Earth) and braking torque arc (clockwise)
        g = ease((t - L5) / 0.6)
        tip = (near[0] - 170 * g, near[1] - (near[1] - E3[1]) * 0.6 * g)
        arrow(d, near, tip, PINK, w=10, head=30)
        txt(d, (430, 610), "Earth's pull", 42, PINK, anchor="ma")
        r = 215
        d.arc([M3[0] - r, M3[1] - r, M3[0] + r, M3[1] + r], 30, 110, fill=PINK, width=10)
        p = (M3[0] + r * math.cos(math.radians(110)), M3[1] + r * math.sin(math.radians(110)))
        d.polygon([(p[0] + 6, p[1] - 26), (p[0] + 4, p[1] + 26), (p[0] - 34, p[1] - 2)], fill=PINK)
        txt(d, (M3[0] + 120, 1060), "BRAKE", 56, PINK, anchor="ma", sw=6)
    if t >= L6:
        k = ease((t - L6) / 0.5)
        txt(d, (540, 1120), "TIDAL LOCKING", int(78 * (0.7 + 0.3 * k)), YEL, anchor="ma", sw=7)
    cur_caption(im, T)
    return im

# ---------- s4: far side is not dark ----------
def s4(t, T):
    im, d = R.base()
    stars(d, seed=11, n=40)
    # sun glow at left
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([-260, 560, 260, 1080], fill=(255, 200, 60, 140))
    glow = glow.filter(ImageFilter.GaussianBlur(60)); im.paste(glow, (0, 0), glow)
    d = ImageDraw.Draw(im)
    d.ellipse([-150, 670, 150, 970], fill=(255, 214, 70))
    txt(d, (40, 990), "SUN", 44, YEL)
    paste_c(im, EARTH_S, 900, 820)
    d = ImageDraw.Draw(im)
    txt(d, (900, 940), "EARTH", 38, WHITE, anchor="ma")
    # rays
    for i, y in enumerate((700, 760, 820, 880, 940)):
        x0 = 170 + ((t * 260 + i * 70) % 160)
        arrow(d, (x0, y), (x0 + 90, y), YEL, w=6, head=20)
    # moon between: sunlit half faces the sun (far side), dark half faces Earth
    mx, my, r = 560, 820, 110
    paste_c(im, MOON_PLAIN, mx, my)
    d = ImageDraw.Draw(im)
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(shade)
    sd.pieslice([mx - r - 2, my - r - 2, mx + r + 2, my + r + 2], -90, 90, fill=(5, 6, 14, 200))
    im.paste(shade, (0, 0), shade); d = ImageDraw.Draw(im)
    txt(d, (540, 380), "NEW MOON", 56, CYAN, anchor="ma")
    if t > 0.8:
        txt(d, (mx - 40, 560), "far side:", 42, YEL, anchor="ma")
        txt(d, (mx - 40, 610), "FULL SUN", 52, YEL, anchor="ma")
        arrow(d, (mx - 60, 670), (mx - 75, my - r + 10), YEL, w=6, head=22)
    if t > 2.2:
        txt(d, (mx + 60, 1000), "near side: night", 42, (170, 175, 210), anchor="ma")
    if t > 0.3:
        s = '"DARK SIDE"'
        f = font(54); tw = d.textlength(s, font=f)
        d.text((540 - tw / 2, 1130), s, font=f, fill=WHITE, stroke_width=5, stroke_fill=BLACK)
        if t > 0.9:
            k = ease((t - 0.9) / 0.4)
            d.line([(540 - tw / 2 - 10, 1165), (540 - tw / 2 - 10 + (tw + 20) * k, 1165)], fill=PINK, width=10)
    cur_caption(im, T)
    return im

# ---------- s5: drifting away ----------
def s5(t, T):
    im, d = R.base()
    stars(d, seed=13, n=45)
    E = (200, 760)
    paste_c(im, EARTH_S, *E)
    dur = S[9] - S[8]
    k = ease(t / dur)
    mx = 560 + 270 * k
    paste_c(im, MOON_S, mx, E[1])
    d = ImageDraw.Draw(im)
    # ghost of the old position
    d.ellipse([560 - 60, E[1] - 60, 560 + 60, E[1] + 60], outline=(120, 125, 160), width=3)
    arrow(d, (590, E[1] + 110), (max(600, mx - 10), E[1] + 110), PINK, w=8, head=26)
    txt(d, (540, 380), "DRIFTING AWAY", 56, PINK, anchor="ma")
    if t > 2.0:
        txt(d, (540, 950), "+3.8 cm", 90, YEL, anchor="ma", sw=7)
        txt(d, (540, 1060), "every year", 50, WHITE, anchor="ma")
    if t > 3.2:
        d.text((540, 1150), "measured by lasers + Apollo mirrors", font=font(34, False), fill=(170, 175, 205), anchor="ma")
    cur_caption(im, T)
    return im

def s5b(t, T):
    global STRIP2
    if STRIP2 is None:
        STRIP2 = swipe_strip(MOON_M, EARTH_S, moon_scale=0.55)
    im, d = R.base()
    k = ease((t - 1.75) / 0.8)  # swipe on the reprise "my maaaaan"
    draw_swipe(im, STRIP2, k)
    cur_caption(im, T)
    return im

# ---------- s6 ----------
def s6(t, T):
    im, d = R.base()
    rr = random.Random(11)
    for i in range(70):
        x = rr.uniform(0, W); y = (rr.uniform(-H, H) + 120 * t) % H
        R.draw_confetto(d, x + 30 * math.sin(t * 3 + i), y, t * 6 + i, rr.choice(R.CONF_COLS), 14)
    paste_c(im, MOON_S, 540, 600)
    d = ImageDraw.Draw(im)
    f = font(84); s = "FOLLOW"; tw = d.textlength(s, font=f)
    d.text(((W - tw) / 2, 760), s, font=f, fill=YEL, stroke_width=8, stroke_fill=BLACK)
    caption(im, CAPS[10], 0.1, t, y=930, size=64)
    return R.fade(im, t, SCENES[-1][2] - SCENES[-1][1], fout=0.5)

FN = dict(s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s5b=s5b, s6=s6)

if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        ims = []
        for a in sys.argv[2:]:
            nm, tt = a.split("@"); tt = float(tt)
            st = [x[1] for x in SCENES if x[0] == nm][0]
            ims.append(FN[nm](tt, st + tt).convert("RGB").resize((360, 640)))
        m = Image.new("RGB", (360 * len(ims), 640))
        for i, x in enumerate(ims): m.paste(x, (360 * i, 0))
        m.save("out/contact.png")
    else:
        for nm in sys.argv[2:]:
            a, b = [(x[1], x[2]) for x in SCENES if x[0] == nm][0]
            R.render_scene(lambda lt, gt: FN[nm](lt, gt), a, b, f"out/{nm}.mp4")
