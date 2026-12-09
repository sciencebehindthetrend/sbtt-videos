# Episode 2026-12-09 (TREND PHYSICS #15): "Headstand and pushup calisthenics challenge" (fixed move sequence
# pushup -> bridge -> headstand to a rhythmic audio; Fresh on Virlo, 183 creators/week, +44%).
# Signature = the pushup, bridge, headstand sequence (said in the hook + end, shown as labelled poses).
# Physics: a pushup is a lever/seesaw with the feet as pivot. Torque balance: hands carry the share of body
# weight set by where the centre of mass sits between feet and hands -> about 69-75 % of body weight
# (Suprak et al. 2011, J Strength Cond Res 25:497-503: 69 % top, 75 % bottom; knee push-up 54-62 %).
# Feet elevated shifts more weight onto the hands. Bridge: hands and feet share the load.
# Headstand: head + hands carry 100 % of body weight; stable because the centre of mass stays above the
# tripod (triangle) base of support.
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
EP = 15

CAPS = [
    "*PUSHUP.* *BRIDGE.* *HEADSTAND.* Which is *heaviest?*",
    "Pushup: your *feet* are the *pivot.*",
    "Your arms lift about *70%* of you.",
    "Knees down: *less.* Feet up: *more.*",
    "Bridge: hands and feet *share* it.",
    "Headstand: head + hands carry *100%.*",
    "Steady: a *triangle,* hips stacked *above* it.",
    "Headstand *wins.* Pushup. Bridge. *Headstand.*",
]
SCENES = [("s%d" % (i + 1), S[i], S[i + 1] if i + 1 < len(S) else TOTAL) for i in range(len(S))]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL
HOOK = "Which one is HEAVIEST?"

# ---------- poses (local coords, ground y=0, facing right) ----------
P_UP = dict(foot=(0, 0), knee=(75, -28), hip=(150, -55), sh=(300, -110), el=(300, -55), hand=(300, 0), head=(342, -132))
P_DOWN = dict(foot=(0, 0), knee=(78, -12), hip=(155, -24), sh=(305, -50), el=(268, -62), hand=(305, 0), head=(350, -66))
P_KNEE = dict(foot=(70, -55), knee=(150, 0), hip=(210, -42), sh=(330, -105), el=(330, -52), hand=(330, 0), head=(372, -128))
P_BENCH = dict(foot=(0, -80), knee=(75, -88), hip=(150, -96), sh=(300, -112), el=(300, -56), hand=(300, 0), head=(344, -130))
P_BRIDGE = dict(foot=(0, 0), knee=(55, -95), hip=(160, -205), sh=(268, -125), el=(288, -62), hand=(300, 0), head=(236, -78))
P_HEAD = dict(foot=(0, -420), knee=(0, -325), hip=(0, -235), sh=(0, -62), el=(46, -58), hand=(46, 0), head=(0, -26))
POSES = dict(pushup=P_UP, bridge=P_BRIDGE, headstand=P_HEAD)


def lerp_pose(a, b, k):
    return {j: (a[j][0] + (b[j][0] - a[j][0]) * k, a[j][1] + (b[j][1] - a[j][1]) * k) for j in a}


def figure(d, pose, ox, oy, s, col=WHITE, cx_off=0):
    P = {j: (ox + (x - cx_off) * s, oy + y * s) for j, (x, y) in pose.items()}
    lw = max(5, int(13 * s))
    d.line([P["foot"], P["knee"], P["hip"], P["sh"]], fill=col, width=lw, joint="curve")
    d.line([P["sh"], P["el"], P["hand"]], fill=col, width=lw, joint="curve")
    r = 25 * s
    hx, hy = P["head"]
    d.ellipse([hx - r, hy - r, hx + r, hy + r], fill=BG, outline=col, width=lw)
    return P


def ground(d, x0, x1, y):
    d.line([(x0, y), (x1, y)], fill=GROUND, width=6)


def base(T):
    """Background; series banner 'TREND PHYSICS #15' only from 2 s on (retention rule)."""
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
    w = 860
    x0 = 540 - w / 2
    y0 = 1252 + (1 - k) * 30
    d.rounded_rectangle([x0, y0, x0 + w, y0 + 96], radius=48, fill=PINK, outline=BLACK, width=5)
    d.text((540, y0 + 48), f"FOLLOW: #{EP + 1} DROPS TOMORROW", font=font(42), fill=WHITE, anchor="mm",
           stroke_width=5, stroke_fill=BLACK)


def seq_label(d, name, y, size=72, k=1.0):
    col = {"pushup": CYAN, "bridge": GREEN, "headstand": ORANGE}[name]
    txt(d, (540, y), name.upper() + ("!" if name == "headstand" else "."), int(size * (0.75 + 0.25 * k)), col, anchor="ma", sw=7)


def seq_dots(d, idx, y=1210):
    names = ["PUSHUP", "BRIDGE", "HEADSTAND"]
    cols = [CYAN, GREEN, ORANGE]
    xs = [250, 540, 830]
    for i, (n, c, x) in enumerate(zip(names, cols, xs)):
        on = i <= idx
        txt(d, (x, y), n, 40, c if on else (70, 76, 100), anchor="ma", sw=4)


def pose_figure(d, name, cx, groundy, s, col):
    """Draw a named pose centred horizontally on cx."""
    p = POSES[name]
    xs = [v[0] for v in p.values()]
    mid = (min(xs) + max(xs)) / 2
    return figure(d, p, cx, groundy, s, col=col, cx_off=mid)


def up_arrow(d, x, ybot, length, col, label=None, lsize=60, w=14):
    arrow(d, (x, ybot), (x, ybot - length), col, w=w, head=40)
    if label:
        txt(d, (x, ybot + 18), label, lsize, col, anchor="ma", sw=6)


def com_dot(d, x, y, r=22, col=PINK):
    d.ellipse([x - r, y - r, x + r, y + r], fill=col, outline=BLACK, width=4)
    d.line([(x - r * 0.7, y), (x + r * 0.7, y)], fill=BLACK, width=4)
    d.line([(x, y - r * 0.7), (x, y + r * 0.7)], fill=BLACK, width=4)


# ---------------- s1: hook = the trend sequence ----------------
def seq_scene(d, t, step, y_fig=1000, s=2.0):
    names = ["pushup", "bridge", "headstand"]
    idx = min(2, int(t / step))
    name = names[idx]
    tk = (t - idx * step) / 0.25
    col = {"pushup": CYAN, "bridge": GREEN, "headstand": ORANGE}[name]
    sc = s * (0.6 if name == "headstand" else 1.0)
    pose_figure(d, name, 540, y_fig, sc, col)
    ground(d, 120, 960, y_fig + 4)
    return idx, name, tk


def s1(t, T):
    im, d = base(T)
    txt(d, (540, 330 if T >= 2.0 else 270), HOOK, 70, YEL, anchor="ma", sw=8)
    idx, name, tk = seq_scene(d, t, 0.95, y_fig=1060, s=2.0)
    seq_label(d, name, 1100, k=1.0 if idx == 0 else ease(tk))
    seq_dots(d, idx, y=1210)
    cur_caption(im, T)
    return im


# ---------------- s2: pushup = seesaw, feet = pivot ----------------
def pushup_at(t, period=1.4):
    ph = (math.sin(t * 2 * math.pi / period - math.pi / 2) + 1) / 2   # 0 = up, 1 = down
    return lerp_pose(P_UP, P_DOWN, ph)


def s2(t, T):
    im, d = base(T)
    txt(d, (540, 345), "PUSHUP = SEESAW", 64, CYAN, anchor="ma")
    gy, ox, s = 1000, 200, 2.0
    figure(d, pushup_at(t), ox, gy, s, col=CYAN)
    ground(d, 100, 980, gy + 4)
    if t > 0.5:
        k = ease((t - 0.5) / 0.3)
        # pivot triangle under the feet
        d.polygon([(ox, gy + 6), (ox - 40 * k, gy + 70 * k), (ox + 40 * k, gy + 70 * k)], fill=YEL, outline=BLACK)
        txt(d, (ox, gy + 85), "PIVOT", int(52 * (0.6 + 0.4 * k)), YEL, anchor="ma", sw=6)
    if t > 1.5:
        # seesaw icon top right
        k = ease((t - 1.5) / 0.3)
        cx, cy = 720, 560
        ang = math.radians(10 * math.sin(t * 3))
        L = 220 * k
        d.polygon([(cx, cy), (cx - 40, cy + 70), (cx + 40, cy + 70)], fill=YEL, outline=BLACK)
        d.line([(cx - L * math.cos(ang), cy - L * math.sin(ang)), (cx + L * math.cos(ang), cy + L * math.sin(ang))], fill=WHITE, width=14)
    cur_caption(im, T)
    return im


# ---------------- s3: CoM near hands -> arms lift ~70 % ----------------
def s3(t, T):
    im, d = base(T)
    txt(d, (540, 345), "WHERE'S YOUR WEIGHT?", 60, PINK, anchor="ma")
    gy, ox, s = 980, 200, 2.0
    pose = pushup_at(t, period=1.6)
    P = figure(d, pose, ox, gy, s, col=CYAN)
    ground(d, 100, 980, gy + 4)
    d.polygon([(ox, gy + 6), (ox - 40, gy + 70), (ox + 40, gy + 70)], fill=YEL, outline=BLACK)
    # centre of mass at 70 % of the way feet -> hands
    fx, hx = P["foot"][0], P["hand"][0]
    cxm = fx + 0.7 * (hx - fx)
    # y on the body line between hip and shoulder
    hipx, hipy = P["hip"]; shx, shy = P["sh"]
    kk = clamp((cxm - hipx) / max(1, shx - hipx))
    cym = hipy + (shy - hipy) * kk
    if t > 0.3:
        com_dot(d, cxm, cym)
        if t < 1.6:
            txt(d, (cxm, cym - 120), "YOUR WEIGHT", 44, PINK, anchor="ma", sw=5)
        for yy in range(int(cym + 30), gy - 10, 26):
            d.line([(cxm, yy), (cxm, yy + 12)], fill=PINK, width=4)
    if t > 1.4:
        k = ease((t - 1.4) / 0.6)
        n = int(round(70 * k))
        arrow(d, (hx, gy + 175), (hx, gy + 175 - 160 * k - 5), CYAN, w=16, head=42)
        txt(d, (hx - 40, gy + 40), f"{n}%", 90, CYAN, anchor="ra", sw=7)
        txt(d, (hx - 40, gy + 145), "ARMS", 44, CYAN, anchor="ra", sw=5)
    if t > 2.8:
        k = ease((t - 2.8) / 0.4)
        arrow(d, (fx + 75, gy + 175), (fx + 75, gy + 175 - 80 * k - 5), WHITE, w=12, head=34)
        txt(d, (fx + 110, gy + 90), "30%", 64, WHITE, anchor="la", sw=6)
        txt(d, (fx + 110, gy + 165), "FEET", 40, WHITE, anchor="la", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s4: knees (less) vs feet up (more) ----------------
def s4(t, T):
    im, d = base(T)
    L = S[4] - S[3]
    half = 1.35
    gy, s = 960, 1.85
    if t < half:
        txt(d, (540, 345), "KNEES DOWN", 66, GREEN, anchor="ma")
        figure(d, P_KNEE, 160, gy, s, col=GREEN)
        ground(d, 100, 980, gy + 4)
        k = ease(t / 0.4)
        hx = 160 + 330 * s
        arrow(d, (hx, gy + 165), (hx, gy + 165 - 70 * k - 5), GREEN, w=16, head=40)
        txt(d, (430, 1040), "LESS", 90, GREEN, anchor="ma", sw=8)
    else:
        tt = t - half
        txt(d, (540, 345), "FEET UP", 66, ORANGE, anchor="ma")
        ox = 220
        # bench
        d.rounded_rectangle([ox - 70, gy - 80 * s, ox + 60, gy], radius=10, fill=(90, 70, 50), outline=BLACK, width=4)
        figure(d, P_BENCH, ox, gy, s, col=ORANGE)
        ground(d, 100, 980, gy + 4)
        k = ease(tt / 0.4)
        hx = ox + 300 * s
        arrow(d, (hx, gy + 165), (hx, gy + 165 - 150 * k - 5), ORANGE, w=22, head=50)
        txt(d, (430, 1040), "MORE", 90, ORANGE, anchor="ma", sw=8)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s5: bridge shares the load ----------------
def s5(t, T):
    im, d = base(T)
    txt(d, (540, 345), "BRIDGE", 70, GREEN, anchor="ma")
    gy, s = 1010, 2.0
    ox = 540 - 150 * s
    rise = ease(t / 0.5)
    pose = lerp_pose(dict(foot=(0, 0), knee=(55, -60), hip=(160, -40), sh=(268, -40), el=(288, -30), hand=(300, 0), head=(236, -30)), P_BRIDGE, rise)
    figure(d, pose, ox, gy, s, col=GREEN)
    ground(d, 100, 980, gy + 4)
    if t > 0.8:
        k = ease((t - 0.8) / 0.4)
        up_arrow(d, ox - 50, gy - 20, 220 * k + 10, WHITE)
        up_arrow(d, ox + 300 * s + 50, gy - 20, 220 * k + 10, WHITE)
    if t > 1.5:
        txt(d, (540, 1060), "SHARED", 80, YEL, anchor="ma", sw=7)
    cta(im, T)
    cur_caption(im, T)
    return im


# ---------------- s6: headstand = 100 % on head + hands ----------------
def s6(t, T):
    im, d = base(T)
    txt(d, (540, 345), "HEADSTAND", 70, ORANGE, anchor="ma")
    gy, s = 1080, 1.4
    up = ease(t / 0.6)
    # legs swing up into the headstand
    tuck = dict(P_HEAD, foot=(-150, -120), knee=(-80, -210), hip=(-10, -200))
    pose = lerp_pose(tuck, P_HEAD, up)
    P = figure(d, pose, 400, gy, s, col=ORANGE)
    ground(d, 100, 980, gy + 4)
    # weight arrow down the body
    if t > 0.7:
        k = ease((t - 0.7) / 0.4)
        hipx, hipy = P["hip"]
        arrow(d, (hipx + 110, hipy), (hipx + 110, hipy + 380 * k + 10), PINK, w=14, head=40)
        txt(d, (hipx + 140, hipy - 70), "ALL OF YOU", 44, PINK, anchor="la", sw=5)
    if t > 1.4:
        k = ease((t - 1.4) / 0.8)
        n = int(round(100 * k))
        txt(d, (760, 760), f"{n}%", 120, YEL, anchor="ma", sw=8)
        txt(d, (760, 900), "head + hands", 44, YEL, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s7: triangle base, hips above ----------------
def s7(t, T):
    im, d = base(T)
    L = S[7] - S[6]
    txt(d, (540, 345), "THE TRIANGLE", 66, YEL, anchor="ma")
    gy, s = 1120, 1.25
    figure(d, P_HEAD, 230, gy, s, col=ORANGE)
    ground(d, 100, 400, gy + 4)
    # top view of the base
    cx, cy = 690, 880
    d.rounded_rectangle([450, 520, 930, 1160], radius=24, fill=PANEL, outline=WHITE, width=4)
    txt(d, (700, 538), "seen from above", 36, WHITE, anchor="ma", sw=3)
    pts = [(cx, cy - 180), (cx - 170, cy + 140), (cx + 170, cy + 140)]
    k = ease(t / 0.6)
    if k > 0:
        n = len(pts)
        for i in range(n):
            a, b = pts[i], pts[(i + 1) % n]
            d.line([a, (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)], fill=YEL, width=8)
    for (px, py), lab in zip(pts, ["HEAD", "HAND", "HAND"]):
        d.ellipse([px - 26, py - 26, px + 26, py + 26], fill=ORANGE, outline=BLACK, width=4)
        txt(d, (px, py + 34) if lab != "HEAD" else (px, py - 80), lab, 34, ORANGE, anchor="ma", sw=4)
    # hips (centre of mass) projection
    if t > 1.0:
        wob = 0.0
        out = 0.0
        if t > 2.6:
            out = ease((t - 2.6) / 0.4) * (1 - ease((t - 3.4) / 0.4))
        wob = 12 * math.sin(t * 6)
        mx, my = cx + wob + 200 * out, cy + 30
        inside = out < 0.45
        com_dot(d, mx, my, r=26, col=GREEN if inside else RED)
        txt(d, (cx, 1095), "HIPS ABOVE: STEADY" if inside else "OUTSIDE: TIP!", 36, GREEN if inside else RED, anchor="ma", sw=5)
    cur_caption(im, T)
    return im


# ---------------- s8: headstand wins -> fast replay of the sequence -> loop to hook ----------------
def s8(t, T):
    im, d = base(T)
    L = TOTAL - S[7]
    if t < 0.95:
        txt(d, (540, 345), "HEAVIEST:", 64, YEL, anchor="ma")
        k = ease(t / 0.3)
        pose_figure(d, "headstand", 540, 1060, 1.1 * (0.85 + 0.15 * k), ORANGE)
        ground(d, 120, 960, 1064)
        txt(d, (540, 430), "HEADSTAND 100%", int(70 * (0.7 + 0.3 * k)), ORANGE, anchor="ma", sw=7)
    elif t < L - 0.75:
        tt = t - 0.95
        txt(d, (540, 345), "PUSHUP. BRIDGE. HEADSTAND.", 50, WHITE, anchor="ma")
        step = (L - 0.75 - 0.95) / 3
        idx, name, tk = seq_scene(d, tt, step, y_fig=1060, s=2.0)
        seq_label(d, name, 1100, k=ease(tk))
        seq_dots(d, idx, y=1210)
    else:
        # loop frame = hook frame
        txt(d, (540, 330), HOOK, 70, YEL, anchor="ma", sw=8)
        pose_figure(d, "pushup", 540, 1060, 2.0, CYAN)
        ground(d, 120, 960, 1064)
        seq_label(d, "pushup", 1100)
        seq_dots(d, 0, y=1210)
    cur_caption(im, T)
    return im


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
