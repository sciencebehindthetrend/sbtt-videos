# Episode 2026-12-04: "Wait, let me wipe the lens" reveal trend -> why a fingerprint smudge blurs a camera
# (lens focusing, oil film scattering light -> haze/halos, smudge is out of focus so it affects the whole frame,
#  tiny phone apertures). Run from a work dir containing timing.json.
import os, sys, math, json, random
sys.path.insert(0, '/home/claude/sbtt-videos/pipeline')
import sbtt_style as R
from PIL import Image, ImageDraw, ImageFilter, ImageChops

W, H, FPS = R.W, R.H, R.FPS
WHITE, YEL, PINK, CYAN, ORANGE, GREEN, BG = R.WHITE, R.YEL, R.PINK, R.CYAN, R.ORANGE, R.GREEN, R.BG
font, ease, clamp, arrow, caption = R.font, R.ease, R.clamp, R.arrow, R.caption
TM = json.load(open("timing.json"))
S = [l["start"] for l in TM["lines"]]
TOTAL = TM["total"]
BLACK = (0, 0, 0)
GREY = (120, 128, 160)
GLASS = (120, 200, 255)
OIL = (235, 200, 150)
CLOTH = (120, 170, 255)

CAPS = [
    "*\"Wait,* *let* *me* *wipe* *the* *lens!\"* Why does ONE fingerprint blur *everything?*",
    "A lens bends light so rays from one point meet at *one* *spot* on the sensor.",
    "That's what *sharp* means.",
    "Your fingertip leaves a thin, uneven film of *skin* *oil.*",
    "Each blob of oil acts like a *tiny* *lens,* bending rays *off* *course.*",
    "Stray rays land in the wrong place: *haze,* *dull* *colors,* *halos.*",
    "The smudge is too close to focus on, so it spreads over the *whole* *picture.*",
    "Phone lenses are only *a* *few* *mm* wide. One fingerprint covers *most* of it.",
    "*\"Wait,* *let* *me* *wipe* *the* *lens.\"* Oil gone, rays *line* *up* *again.*",
    "Follow for the science behind the *next* *trend.*",
]
SCENES = [("s1", 0.0, S[1]), ("s2", S[1], S[3]), ("s3", S[3], S[4]), ("s4", S[4], S[5]),
          ("s5", S[5], S[6]), ("s6", S[6], S[7]), ("s7", S[7], S[8]), ("s8", S[8], S[9]),
          ("s9", S[9], TOTAL)]


def cur_caption(im, T):
    if T < S[0] - 0.1:
        return
    i = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    caption(im, CAPS[i], S[i] - 0.1, T, y=1380, size=56, maxw=800)


def txt(d, xy, s, size, col, anchor="la", sw=5):
    d.text(xy, s, font=font(size), fill=col, stroke_width=sw, stroke_fill=BLACK, anchor=anchor)


# ---------------- the "photo" on the phone: a night street with lamps + a Christmas tree ----------------
PW, PH = 500, 760


def make_scene():
    im = Image.new("RGB", (PW, PH), (18, 26, 60))
    d = ImageDraw.Draw(im)
    for y in range(PH):
        c = int(18 + 30 * y / PH)
        d.line([(0, y), (PW, y)], fill=(c, c + 8, 60 + int(30 * y / PH)))
    rr = random.Random(3)
    for _ in range(40):
        x, y = rr.uniform(0, PW), rr.uniform(0, 260)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(230, 230, 255))
    d.ellipse([360, 70, 440, 150], fill=(250, 245, 220))           # moon
    # buildings with lit windows
    bx = 0
    for wdt, hgt, col in [(110, 330, (40, 46, 80)), (130, 420, (52, 58, 96)), (100, 300, (44, 50, 86)), (160, 380, (36, 42, 74))]:
        top = PH - 170 - hgt
        d.rectangle([bx, top, bx + wdt, PH - 170], fill=col)
        for wy in range(top + 24, PH - 190, 46):
            for wx in range(bx + 16, bx + wdt - 20, 32):
                if rr.random() < 0.55:
                    d.rectangle([wx, wy, wx + 16, wy + 22], fill=(255, 214, 120))
        bx += wdt
    d.rectangle([0, PH - 170, PW, PH], fill=(30, 30, 44))             # street
    for x in range(20, PW, 90):
        d.rectangle([x, PH - 90, x + 50, PH - 80], fill=(200, 200, 210))
    # street lamps
    for lx in (70, 430):
        d.rectangle([lx - 5, PH - 400, lx + 5, PH - 170], fill=(70, 74, 90))
        d.ellipse([lx - 22, PH - 430, lx + 22, PH - 386], fill=(255, 236, 170))
    # Christmas tree
    cx, base_y = 250, PH - 175
    for k, (w_, h_) in enumerate([(200, 120), (160, 110), (110, 100)]):
        y0 = base_y - 90 * k
        d.polygon([(cx - w_ / 2, y0), (cx + w_ / 2, y0), (cx, y0 - h_ - 40)], fill=(30, 140, 80))
    d.polygon([(cx, base_y - 370), (cx + 16, base_y - 340), (cx - 16, base_y - 340)], fill=YEL)
    cols = [PINK, CYAN, YEL, ORANGE, (180, 120, 255)]
    for i in range(22):
        u = rr.uniform(0.05, 0.95)
        y = base_y - u * 300
        half = 100 * (1 - u) + 6
        x = cx + rr.uniform(-half * 0.8, half * 0.8)
        c = cols[i % len(cols)]
        d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=c)
    return im


def smudge(img, amount=1.0):
    blur = img.filter(ImageFilter.GaussianBlur(9 * amount + 0.01))
    # bright parts -> glowing halos
    lum = img.convert("L").point(lambda v: 255 if v > 190 else 0)
    bright = Image.composite(img, Image.new("RGB", img.size, BLACK), lum)
    glow = bright.filter(ImageFilter.GaussianBlur(26 * amount + 0.01))
    out = ImageChops.add(blur, glow.point(lambda v: min(255, int(v * 1.6))))
    haze = Image.new("RGB", img.size, (140, 140, 160))
    out = Image.blend(out, haze, 0.28 * amount)
    # faint diagonal smear streaks
    st = Image.new("L", img.size, 0)
    sd = ImageDraw.Draw(st)
    rr = random.Random(9)
    for _ in range(26):
        x = rr.uniform(-200, PW); y = rr.uniform(0, PH)
        sd.line([(x, y), (x + 260, y - 160)], fill=int(60 * amount), width=rr.randint(6, 18))
    st = st.filter(ImageFilter.GaussianBlur(8))
    out = Image.composite(Image.new("RGB", img.size, (210, 205, 200)), out, st)
    return out


SHARP = make_scene()
BLURRY = smudge(SHARP)


def fingerprint_layer(w, h, alpha=110, col=OIL, seed=1):
    lay = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    rr = random.Random(seed)
    cx, cy = w / 2, h / 2
    for k in range(1, 18):
        rx, ry = k * w / 38, k * h / 38
        a0 = rr.uniform(0, 360)
        for seg in range(3):
            s0 = a0 + seg * 120 + rr.uniform(0, 30)
            d.arc([cx - rx, cy - ry, cx + rx, cy + ry], s0, s0 + rr.uniform(60, 100), fill=col + (alpha,), width=max(3, int(w / 70)))
    return lay


def phone(im, cx, top, wipe_u=None, show="blurry", fp_k=0.0):
    """Draw a phone showing the photo. wipe_u in [0,1]: cloth sweep progress (reveals SHARP behind it)."""
    d = ImageDraw.Draw(im)
    x0, y0 = int(cx - PW / 2), int(top)
    d.rounded_rectangle([x0 - 22, y0 - 22, x0 + PW + 22, y0 + PH + 22], radius=50, fill=(10, 12, 20), outline=(90, 96, 130), width=5)
    if show == "sharp":
        scr = SHARP.copy()
    else:
        scr = BLURRY.copy()
    if wipe_u is not None:
        # region already wiped = left of a slanted line moving right
        m = Image.new("L", (PW, PH), 0)
        md = ImageDraw.Draw(m)
        xl = -250 + (PW + 500) * wipe_u
        md.polygon([(-300, -10), (xl + 120, -10), (xl - 120, PH + 10), (-300, PH + 10)], fill=255)
        scr = Image.composite(SHARP, BLURRY, m)
    if fp_k > 0:
        # fingerprint lands -> picture goes blurry again
        b = Image.blend(SHARP, BLURRY, clamp(fp_k))
        scr = b
    mask = Image.new("L", (PW, PH), 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, PW, PH], radius=32, fill=255)
    im.paste(scr, (x0, y0), mask)
    if fp_k > 0:
        fl = fingerprint_layer(300, 380, alpha=int(150 * clamp(fp_k * 1.5)), col=(250, 225, 190))
        im.paste(fl, (x0 + 110, y0 + 180), fl)
    if wipe_u is not None and 0 < wipe_u < 1:
        cloth(im, x0 - 250 + (PW + 500) * wipe_u, y0 + PH / 2)


def cloth(im, x, y, ang=-28):
    lay = Image.new("RGBA", (300, 360), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rounded_rectangle([20, 20, 280, 340], radius=46, fill=CLOTH + (255,), outline=BLACK + (255,), width=6)
    for k in range(40, 330, 26):
        d.line([(30, k), (270, k)], fill=(150, 195, 255, 255), width=4)
    lay = lay.rotate(ang, expand=True, resample=Image.BICUBIC)
    im.paste(lay, (int(x - lay.width / 2), int(y - lay.height / 2)), lay)


def signature(d, t, t_in, y=330):
    """The trend's on-screen catchphrase."""
    if t < t_in:
        return
    k = ease((t - t_in) / 0.3)
    txt(d, (540, y + (1 - k) * 20), "\"WAIT, LET ME", int(62 * (0.8 + 0.2 * k)), WHITE, anchor="ma", sw=7)
    txt(d, (540, y + 66 + (1 - k) * 20), "WIPE THE LENS\"", int(62 * (0.8 + 0.2 * k)), YEL, anchor="ma", sw=7)


# ---------------- s1: hook — blurry, wipe, sharp; then a fingerprint ruins it again ----------------
def s1(t, T):
    im, d = R.base()
    signature(d, t, 0.1)
    top = 548
    if t < 0.9:
        phone(im, 540, top, show="blurry")
    elif t < 2.4:
        phone(im, 540, top, wipe_u=(t - 0.9) / 1.5)
    elif t < 2.9:
        phone(im, 540, top, show="sharp")
    else:
        phone(im, 540, top, show="sharp", fp_k=ease((t - 2.9) / 0.6))
        d = ImageDraw.Draw(im)
        if t > 3.3:
            txt(d, (540, 900), "?", 220, PINK, anchor="mm", sw=10)
    cur_caption(im, T)
    return R.fade(im, t, 99, fin=0.12)


# ---------------- ray diagram helpers (side view) ----------------
LX, LY, LH = 470, 760, 380     # lens centre x, axis y, lens height
SX = 860                       # sensor x
OBJ = (150, 640)               # object point (a lamp)
IMG = (SX, 900)                # where its rays focus (inverted)


def lens_shape(d, x=LX, y=LY, h=LH, col=GLASS):
    d.ellipse([x - 42, y - h / 2, x + 42, y + h / 2], fill=col + (0,) if False else (60, 110, 160), outline=col, width=6)


def sensor(d):
    d.rectangle([SX, LY - 230, SX + 26, LY + 230], fill=(70, 80, 110), outline=WHITE, width=3)
    txt(d, (SX + 13, LY + 250), "sensor", 34, WHITE, anchor="ma", sw=4)


def lamp(d, x, y, r=22):
    d.ellipse([x - r - 10, y - r - 10, x + r + 10, y + r + 10], fill=(90, 80, 40))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 230, 140))


RAY_YS = [LY - 150, LY - 90, LY - 30, LY + 30, LY + 90, LY + 150]


def rays(d, k, col=YEL, w=5, skip=()):
    for j, ly in enumerate(RAY_YS):
        if j in skip:
            continue
        p0, p1, p2 = OBJ, (LX, ly), IMG
        L1 = math.dist(p0, p1); L2 = math.dist(p1, p2)
        s = k * (L1 + L2)
        if s <= L1:
            u = s / L1
            d.line([p0, (p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u)], fill=col, width=w)
        else:
            u = clamp((s - L1) / L2)
            d.line([p0, p1], fill=col, width=w)
            d.line([p1, (p1[0] + (p2[0] - p1[0]) * u, p1[1] + (p2[1] - p1[1]) * u)], fill=col, width=w)


def s2(t, T):
    im, d = R.base()
    txt(d, (540, 345), "HOW A LENS FOCUSES", 56, CYAN, anchor="ma")
    sensor(d)
    lens_shape(d)
    lamp(d, *OBJ)
    txt(d, (OBJ[0], OBJ[1] - 80), "lamp", 36, WHITE, anchor="ma", sw=4)
    txt(d, (LX, LY - LH / 2 - 60), "lens", 36, GLASS, anchor="ma", sw=4)
    k = clamp((t - 0.8) / 3.0)
    rays(d, k)
    if k >= 1:
        g = 0.5 + 0.5 * math.sin(t * 6)
        r = 16 + 6 * g
        d.ellipse([IMG[0] - r, IMG[1] - r, IMG[0] + r, IMG[1] + r], fill=YEL, outline=BLACK, width=3)
        txt(d, (SX - 30, IMG[1] + 40), "one spot", 38, YEL, anchor="ra", sw=4)
    L2 = S[2] - S[1]
    if t > L2:
        kk = ease((t - L2) / 0.4)
        txt(d, (540, 1110), "SHARP", int(110 * (0.6 + 0.4 * kk)), GREEN, anchor="ma", sw=9)
    cur_caption(im, T)
    return im


# ---------------- s3: fingertip presses on the lens, leaves oil ----------------
def s3(t, T):
    im, d = R.base()
    txt(d, (540, 345), "SKIN OIL", 64, OIL, anchor="ma")
    cx, cy, r = 540, 800, 250
    # camera lens, front view
    d.ellipse([cx - r - 40, cy - r - 40, cx + r + 40, cy + r + 40], fill=(30, 32, 44), outline=(110, 116, 150), width=8)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(26, 50, 90), outline=GLASS, width=5)
    d.ellipse([cx - r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55], fill=(16, 30, 60))
    d.arc([cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8], 200, 250, fill=(200, 230, 255), width=10)
    # finger comes in and lifts away
    press = 0.6
    if t < press:
        fy = cy - 520 + 520 * ease(t / press)
    elif t < 1.4:
        fy = cy
    else:
        fy = cy - 520 * ease((t - 1.4) / 0.6)
    if t > press:
        a = int(170 * clamp((t - press) / 0.4))
        fl = fingerprint_layer(360, 440, alpha=a, col=(245, 215, 170), seed=4)
        im.paste(fl, (cx - 180 + 20, cy - 220 - 10), fl)
    d = ImageDraw.Draw(im)
    if t < 2.1:
        d.rounded_rectangle([cx - 120, fy - 360, cx + 120, fy + 140], radius=110, fill=(240, 196, 160), outline=BLACK, width=5)
        d.rounded_rectangle([cx - 70, fy - 30, cx + 70, fy + 110], radius=50, fill=(250, 220, 200))
    if t > 2.0:
        txt(d, (540, 1150), "thin + uneven", 50, OIL, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s4: zoom — oil blobs = tiny lenses bending rays off course ----------------
BLOBS = [(560, 0.55), (660, 0.75), (760, 0.4), (870, 0.9), (980, 0.6), (1090, 0.7), (1180, 0.5)]


def s4(t, T):
    im, d = R.base()
    txt(d, (540, 345), "ZOOM IN", 60, CYAN, anchor="ma")
    gx = 640                                  # glass surface x
    d.rectangle([gx, 470, gx + 260, 1200], fill=(40, 80, 130), outline=GLASS, width=5)
    txt(d, (gx + 130, 1215), "lens glass", 36, GLASS, anchor="ma", sw=4)
    # oil blobs (bumps on the glass surface, facing left)
    for (y, s) in BLOBS:
        rr_ = 44 * s
        d.ellipse([gx - rr_, y - rr_ * 1.2, gx + rr_, y + rr_ * 1.2], fill=OIL, outline=BLACK, width=3)
    d.rectangle([gx + 3, 472, gx + 60, 1198], fill=(40, 80, 130))
    d.line([(gx, 470), (gx, 1200)], fill=GLASS, width=5)
    txt(d, (gx - 30, 440), "oil blobs", 40, OIL, anchor="ra", sw=4)
    # incoming parallel rays
    k = clamp((t - 0.4) / 1.6)
    ys = [540, 610, 700, 800, 890, 980, 1070, 1130, 1170]
    rr = random.Random(5)
    for j, y in enumerate(ys):
        hit = None
        for (by, s) in BLOBS:
            if abs(by - y) < 44 * s * 1.1:
                hit = (by, s)
        xe = 80 + (gx - 40 - 80) * k
        d.line([(80, y), (xe, y)], fill=YEL if hit is None else PINK, width=6)
        if k >= 1:
            u = clamp((t - 2.0) / 1.0)
            if hit is None:
                d.line([(gx - 40, y), (gx - 40 + (W - gx - 10) * u * 0.55, y)], fill=YEL, width=6)
            else:
                ang = (y - hit[0]) / 40.0 * 0.6 + rr.uniform(-0.25, 0.25)
                L = 360 * u
                ex, ey = gx - 40 + L * math.cos(ang), y + L * math.sin(ang)
                d.line([(gx - 40, y), (ex, ey)], fill=PINK, width=6)
    if t > 3.2:
        d.rounded_rectangle([90, 1225, 560, 1305], radius=24, fill=(10, 12, 22))
        txt(d, (325, 1237), "each blob = tiny lens", 40, PINK, anchor="ma", sw=4)
    cur_caption(im, T)
    return im


# ---------------- s5: stray rays -> haze, dull colours, halos ----------------
def s5(t, T):
    im, d = R.base()
    # compact ray diagram on top
    sc_y = -160
    def P(p):
        return (p[0], p[1] + sc_y)
    d.rectangle([SX, LY - 200 + sc_y, SX + 22, LY + 200 + sc_y], fill=(70, 80, 110), outline=WHITE, width=3)
    d.ellipse([LX - 36, LY - 170 + sc_y, LX + 36, LY + 170 + sc_y], fill=(60, 110, 160), outline=GLASS, width=5)
    for (y, s) in [(LY - 110, 0.5), (LY + 20, 0.6), (LY + 120, 0.45)]:
        rr_ = 22 * s + 8
        d.ellipse([LX - 36 - rr_, y + sc_y - rr_, LX - 36 + rr_, y + sc_y + rr_], fill=OIL)
    lamp(d, *P(OBJ), r=18)
    k = clamp(t / 1.4)
    imgp = (SX, 860 + sc_y)
    rr = random.Random(2)
    for j, ly in enumerate([LY - 140, LY - 110, LY - 60, LY - 10, LY + 20, LY + 70, LY + 120, LY + 150]):
        stray = j in (1, 4, 6)
        end = (SX, LY - 180 + 360 * rr.random() + sc_y) if stray else imgp
        p1 = (LX, ly + sc_y)
        d.line([P(OBJ), p1], fill=YEL, width=4)
        if k > 0:
            e = (p1[0] + (end[0] - p1[0]) * k, p1[1] + (end[1] - p1[1]) * k)
            d.line([p1, e], fill=PINK if stray else YEL, width=5)
            if stray and k >= 1:
                d.ellipse([end[0] - 9, end[1] - 9, end[0] + 9, end[1] + 9], fill=PINK)
    txt(d, (150, 830), "stray rays", 40, PINK, anchor="la", sw=4)
    # compare: clean vs smudged crops
    cw, ch = 340, 360
    crop_box = (40, 230, 40 + cw, 230 + ch)
    a = SHARP.crop(crop_box)
    b = BLURRY.crop(crop_box)
    m = Image.new("L", (cw, ch), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, cw, ch], radius=24, fill=255)
    if t > 1.6:
        im.paste(a, (160, 920), m)
        d.text((160 + cw / 2, 1290), "clean", font=font(38), fill=GREEN, anchor="ma", stroke_width=4, stroke_fill=BLACK)
    if t > 2.4:
        im.paste(b, (580, 920), m)
        d.text((580 + cw / 2, 1290), "smudged", font=font(38), fill=PINK, anchor="ma", stroke_width=4, stroke_fill=BLACK)
    L = S[6] - S[5]
    tags = [("haze", 0.45), ("dull colors", 0.62), ("halos", 0.82)]
    for j, (s, f) in enumerate(tags):
        if t > L * f:
            tw_ = d.textlength(s, font=font(38))
            d.rounded_rectangle([750 - tw_ / 2 - 16, 948 + 64 * j, 750 + tw_ / 2 + 16, 1004 + 64 * j], radius=24, fill=(10, 12, 22))
            txt(d, (750, 950 + 64 * j), s, 38, YEL, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s6: the smudge itself is far out of focus -> spread over the whole frame ----------------
def s6(t, T):
    im, d = R.base()
    txt(d, (540, 345), "WHY YOU CAN'T SEE IT", 56, CYAN, anchor="ma")
    sensor(d)
    lens_shape(d)
    lamp(d, *OBJ)
    # lamp rays focus to a point
    rays(d, 1.0, col=(200, 170, 60), w=3)
    d.ellipse([IMG[0] - 12, IMG[1] - 12, IMG[0] + 12, IMG[1] + 12], fill=YEL)
    # smudge sitting right on the lens front
    sm = (LX - 46, LY - 40)
    d.ellipse([sm[0] - 20, sm[1] - 20, sm[0] + 20, sm[1] + 20], fill=OIL, outline=BLACK, width=3)
    k = ease((t - 1.0) / 1.8)
    if k > 0:
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ld = ImageDraw.Draw(lay)
        top = (SX, LY - 230); bot = (SX, LY + 230)
        tp = (sm[0] + (top[0] - sm[0]) * k, sm[1] + (top[1] - sm[1]) * k)
        bp = (sm[0] + (bot[0] - sm[0]) * k, sm[1] + (bot[1] - sm[1]) * k)
        ld.polygon([sm, tp, bp], fill=PINK + (90,))
        im.paste(lay, (0, 0), lay)
        d = ImageDraw.Draw(im)
        d.line([sm, tp], fill=PINK, width=5)
        d.line([sm, bp], fill=PINK, width=5)
    d.ellipse([sm[0] - 20, sm[1] - 20, sm[0] + 20, sm[1] + 20], fill=OIL, outline=BLACK, width=3)
    txt(d, (150, 1060), "smudge: way too close", 40, OIL, anchor="la", sw=4)
    txt(d, (150, 1110), "to focus", 40, OIL, anchor="la", sw=4)
    if t > 3.6:
        kk = ease((t - 3.6) / 0.4)
        txt(d, (540, 1190), "WHOLE PICTURE", int(78 * (0.6 + 0.4 * kk)), PINK, anchor="ma", sw=8)
    cur_caption(im, T)
    return im


# ---------------- s7: phone lens is tiny -> one print covers most of it ----------------
def s7(t, T):
    im, d = R.base()
    txt(d, (540, 345), "SIZE MATTERS", 60, CYAN, anchor="ma")
    # left: phone lens (tiny), right: big camera lens
    def lens_front(cx, cy, r):
        d.ellipse([cx - r - 14, cy - r - 14, cx + r + 14, cy + r + 14], fill=(30, 32, 44), outline=(110, 116, 150), width=5)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(26, 50, 90), outline=GLASS, width=4)
    lens_front(270, 760, 70)
    lens_front(740, 760, 190)
    txt(d, (270, 980), "phone lens", 40, WHITE, anchor="ma", sw=4)
    txt(d, (270, 1030), "a few mm", 40, YEL, anchor="ma", sw=4)
    txt(d, (740, 980), "big camera lens", 40, WHITE, anchor="ma", sw=4)
    # same-size fingerprint lands on both
    if t > 1.0:
        a = int(200 * clamp((t - 1.0) / 0.5))
        fl = fingerprint_layer(130, 160, alpha=a, col=(250, 220, 175), seed=7)
        im.paste(fl, (270 - 65 + 8, 760 - 80 + 6), fl)
        im.paste(fl, (740 - 65 + 60, 760 - 80 + 50), fl)
    d = ImageDraw.Draw(im)
    if t > 2.6:
        txt(d, (270, 1100), "MOST", 64, PINK, anchor="ma", sw=6)
        txt(d, (270, 1170), "covered", 40, PINK, anchor="ma", sw=4)
    if t > 3.4:
        txt(d, (740, 1100), "small part", 56, GREEN, anchor="ma", sw=6)
    cur_caption(im, T)
    return im


# ---------------- s8: signature again — wipe, sharp ----------------
def s8(t, T):
    im, d = R.base()
    signature(d, t, 0.0)
    top = 548
    if t < 0.6:
        phone(im, 540, top, show="blurry")
    elif t < 2.6:
        phone(im, 540, top, wipe_u=(t - 0.6) / 2.0)
    else:
        phone(im, 540, top, show="sharp")
        d = ImageDraw.Draw(im)
        kk = ease((t - 2.6) / 0.4)
        d.rounded_rectangle([300, 1180, 780, 1270], radius=40, fill=(10, 12, 22))
        txt(d, (540, 1190), "SHARP AGAIN", int(60 * (0.7 + 0.3 * kk)), GREEN, anchor="ma", sw=6)
    cur_caption(im, T)
    return im


# ---------------- s9: follow ----------------
def s9(t, T):
    im, d = R.base()
    rr = random.Random(11)
    for i in range(70):
        x = rr.uniform(0, W); y = (rr.uniform(-H, H) + 120 * t) % H
        R.draw_confetto(d, x + 30 * math.sin(t * 3 + i), y, t * 6 + i, rr.choice(R.CONF_COLS), 14)
    cloth(im, 540, 560 + 20 * math.sin(t * 4), ang=-20 + 25 * math.sin(t * 5))
    d = ImageDraw.Draw(im)
    f = font(84); s = "FOLLOW"; tw = d.textlength(s, font=f)
    d.text(((W - tw) / 2, 790), s, font=f, fill=YEL, stroke_width=8, stroke_fill=BLACK)
    caption(im, CAPS[9], 0.1, t, y=960, size=64)
    return R.fade(im, t, SCENES[-1][2] - SCENES[-1][1], fout=0.5)


FN = dict(s1=s1, s2=s2, s3=s3, s4=s4, s5=s5, s6=s6, s7=s7, s8=s8, s9=s9)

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
