# Episode 2026-12-17 (TREND PHYSICS #23): "Dog Drummer" — AI remakes of Emil Vergo's water-drum clip: a serious dog
# pours water on the drum, flicks the bottle away, and the water EXPLODES off the drum on every hit.
# Physics: nothing glues the water to the skin, only gravity holds it. The stick punches the skin down, it springs back
# up and lifts the water; then the skin snaps down with an acceleration bigger than g (faster than free fall), so the
# water can't follow and flies off. The skin keeps vibrating, far harder than gravity, so every hit = splash.
# 3D scene: pipeline/3d/episodes/2026-12-17_dog_drummer_water_splash.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-17_dog_drummer_water_splash.js"   # relative to pipeline/3d
S = [0.0, 5.058, 9.006, 13.658, 18.993, 23.047]
TOTAL = 27.034
EP = 23
CAPS = [
    "The *dog drummer* pours water... why does it *EXPLODE* on every hit?",
    "Nothing *glues* the water down. Only *gravity* holds it.",
    "The stick punches the skin *down.* It *springs back up* and lifts the water.",
    "The skin snaps down *faster than free fall.* The water can't follow: it *flies.*",
    "And the skin keeps *shaking,* far harder than *gravity* can pull.",
    "Every time the *dog drummer* hits... *SPLASH!*",
]
HOOK = ("WHY DOES THE WATER", "EXPLODE?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 62, WHITE, stroke=10)
    text(c, 540, y + 80, HOOK[1], 84, CYAN, stroke=11)


def sburst(c, cx, cy, k, lines, size, sc0=0.65, col=YEL, fill=PINK, wx=1.6):
    if k <= 0: return
    sc = sc0 * (0.5 + 0.5 * ease(k) + 0.06 * math.sin(k * 20) * (1 - clamp(k)))
    n = 14
    c.new_path()
    for j in range(2 * n):
        r = (165 if j % 2 == 0 else 118) * sc
        a = math.pi * j / n + 0.1
        x, y = cx + r * wx * math.cos(a), cy + r * 0.85 * math.sin(a)
        (c.move_to if j == 0 else c.line_to)(x, y)
    c.close_path()
    src(c, fill); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()
    lh = size * sc / sc0 * 1.1
    for q, s in enumerate(lines):
        text(c, cx, cy + (q - (len(lines) - 1) / 2) * lh, s, size * sc / sc0, col, stroke=8)


def label(c, p, s, col, dx=0, dy=0, size=46, anchor="c"):
    x = min(880, max(200, p[0] + dx))
    y = min(1290, max(520, p[1] + dy))
    text(c, x, y, s, size, col, anchor=anchor, stroke=8)
    return x, y


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def splash(c, pts, T, side_seed=0):
    """SPLASH! burst right after each hit, alternating sides (the trend's signature: water exploding on every hit)."""
    sh = pts.get("sinceHit", 9)
    if sh < 0.4:
        n = int(round((T - sh) / 0.45))
        x = 240 if (n + side_seed) % 2 == 0 else 800
        sburst(c, x, 900, clamp(sh / 0.12), ["SPLASH!"], 44, sc0=0.5, fill=CYAN, col=WHITE, wx=1.35)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 370
    if i == 0:
        hook(c, 330 if T < 2 else 380)
        if t < 1.0 and "bottle" in pts:
            bx, by = pts["bottle"]
            text(c, min(880, bx + 150), max(560, by - 40), "POUR...", 52, CYAN, stroke=8)
        splash(c, pts, T)
    elif i == 1:
        text(c, 540, ty_, "NO GLUE.", 70, WHITE)
        if t > 1.6:
            text(c, 540, 455, "ONLY GRAVITY HOLDS IT", 56 * pop(t, 1.6), PINK)
        if t > 1.0 and "g" in pts:
            label(c, pts["g"], "GRAVITY", PINK, dy=-40, size=44)
    elif i == 2:
        s = pts.get("s", -1)
        if s < 0:
            text(c, 540, ty_, "SLOW MOTION", 66, WHITE)
        elif s < 0.025:
            text(c, 540, ty_, "1. STICK PUNCHES DOWN", 60, CYAN)
        else:
            text(c, 540, ty_, "2. SKIN SPRINGS UP", 64, CYAN)
            text(c, 540, 455, "...AND LIFTS THE WATER", 52 * pop(t, 2.9), WHITE)
    elif i == 3:
        text(c, 540, ty_, "3. SKIN SNAPS DOWN", 64, ORANGE)
        if t > 0.6:
            text(c, 540, 455, "FASTER THAN FREE FALL", 54 * pop(t, 0.6), YEL)
        if t > 1.0 and "up" in pts:
            x, y = pts["up"]; text(c, min(800, max(280, x)), max(580, y - 40), "WATER CAN'T FOLLOW", 42, YEL)
        if "down" in pts and t < 2.6:
            label(c, pts["down"], "SKIN", CYAN, dy=40, size=44)
        if t > 3.2:
            sburst(c, 540, 1150, clamp((t - 3.2) / 0.2), ["IT FLIES!"], 50, sc0=0.55, fill=PINK, col=YEL)
    elif i == 4:
        text(c, 540, ty_, "SHAKING AGAIN AND AGAIN", 56, WHITE)
        if t > 1.4:
            text(c, 540, 455, "FAR HARDER THAN GRAVITY", 54 * pop(t, 1.4), CYAN)
        if "skinArr" in pts:
            label(c, pts["skinArr"], "SKIN", CYAN, dy=-30, size=46)
            label(c, pts["gArr"], "GRAVITY", PINK, dy=70, size=40)
        splash(c, pts, T, 1)
    elif i == 5:
        if not pts.get("loopOut"):
            text(c, 540, ty_, "EVERY HIT...", 66, WHITE)
            splash(c, pts, T)
            if t > 1.6:
                sburst(c, 540, 470, clamp((t - 1.6) / 0.2), ["SPLASH!"], 70, sc0=0.62, fill=CYAN, col=WHITE)
        else:
            hook(c, 380)
    ui = fr.compose(glow=0.35)
    banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=50, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
