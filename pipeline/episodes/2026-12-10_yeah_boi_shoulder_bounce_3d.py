# Episode 2026-12-10 (TREND PHYSICS #16), 3D version — reference for the 3D pipeline.
# 3D scene: pipeline/3d/episodes/2026-12-10_yeah_boi_shoulder_bounce.js ; this file = the 2D UI layer + render calls.
# Copy its STRUCTURE (S/TOTAL from timing.json, felt-state helper, ui_frame per scene), never its drawings.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg   (LOOK at it)
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-10_yeah_boi_shoulder_bounce.js"   # relative to pipeline/3d
S = [0.0, 5.4, 9.43, 13.0, 17.2, 19.9, 23.8]
TOTAL = 27.633
EP = 16
PERIOD, AMP = 0.9, 0.55
CAPS = [
    "*YEAH BOI!* Why do they get *heavier,* then *lighter?*",
    "Still: shoulders push *exactly* their weight.",
    "Dip + push up: you push *MORE.* *Heavier!*",
    "Top: you start *dropping.* *Lighter!*",
    "Like a *roller coaster* drop.",
    "Drop faster than *free fall:* they *float off.*",
    "*Hold the feet.* *YEAH BOI!*",
]
HOOK = "Heavier, then LIGHTER?"
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def bounce(t):
    ph = 2 * math.pi * t / PERIOD
    return (1 - math.cos(ph)) / 2, 1 - AMP * math.cos(ph)


def felt(T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    if i in (0, 6): return bounce(t)[1]
    if i == 2: return bounce(PERIOD / 2 * ease(t / 0.8) if t <= 1.8 else PERIOD / 2 + 0.25 * math.sin((t - 1.8) * 3))[1]
    if i == 3: return bounce(PERIOD / 2 + PERIOD / 2 * ease(t / 0.8) if t <= 1.8 else PERIOD + 0.22 * math.sin((t - 1.8) * 3))[1]
    if i == 5:
        k = ease(clamp((t - 0.5) / 0.9)); return 1 - AMP * 1.8 * k if t > 0.5 else 1.0
    return 1.0


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    f = felt(T)
    if i != 4:
        glass_meter(c, f, AMP, x=880, y0=560, y1=1000)
    if "kid" in pts: text(c, pts["kid"][0], pts["kid"][1] - 40, "KID", 42, PINK)
    if "push" in pts and f > 0.05 and i in (1, 2, 3): text(c, pts["push"][0], pts["push"][1] + 30, "PUSH", 42, CYAN)
    if "gapTop" in pts:
        (x0, y0), (x1, y1) = pts["gapTop"], pts["gapBot"]
        poly(c, [(x0, y0), (x1, y1)], 8, RED); text(c, x0 - 20, (y0 + y1) / 2, "GAP", 46, RED, anchor="r")
    ty_ = 345
    if i == 0:
        text(c, 540, 360 if T >= 2 else 300, HOOK, 74, YEL, stroke=10)
        if t < 1.6: burst(c, 540, 470, max(0.7, clamp(t / 0.2)), size=76)
        else: text(c, 540, 470, "HEAVIER!" if f > 1 else "LIGHTER!", 86, ORANGE if f > 1 else CYAN, stroke=10)
    elif i == 1:
        text(c, 540, ty_, "STANDING STILL", 66, GREEN)
        if t > 1.4: text(c, 540, 440, "PUSH = WEIGHT", 64, WHITE)
    elif i == 2:
        text(c, 540, ty_, "DIP + PUSH UP", 66, ORANGE)
        if t > 1.0: text(c, 540, 440, "PUSH > WEIGHT", 64 * (0.7 + 0.3 * ease((t - 1) / 0.3)), ORANGE)
        if t > 2.2: text(c, 190, 1120, "HEAVIER", 58, ORANGE)
    elif i == 3:
        text(c, 540, ty_, "TOP OF THE BOUNCE", 62, CYAN)
        if t > 1.0: text(c, 540, 440, "PUSH < WEIGHT", 64 * (0.7 + 0.3 * ease((t - 1) / 0.3)), CYAN)
        if t > 2.4: text(c, 190, 1120, "LIGHTER", 58, CYAN)
    elif i == 4:
        text(c, 540, 365, "ROLLER COASTER DROP", 60, PURPLE)
        if pts.get("over"): text(c, 540, 450, "STOMACH LIFT = LIGHTER", 50, CYAN)
    elif i == 5:
        text(c, 540, ty_, "FASTER THAN FREE FALL", 58, RED)
        if t > 1.0: text(c, 540, 440, "PUSH = 0", 60, RED)
        if t > 2.0:
            text(c, 60, 1080, "THEY", 56, WHITE, anchor="l"); text(c, 60, 1145, "FLOAT OFF!", 56, WHITE, anchor="l")
    elif i == 6:
        if t < L - 0.9:
            if t <= 1.5: text(c, 540, ty_, "HOLD THE FEET", 66, GREEN)
            else: burst(c, 540, 450, clamp((t - 1.5) / 0.2), size=84)
        else:
            text(c, 540, 360, HOOK, 74, YEL, stroke=10); burst(c, 540, 525, 1.0, size=76)
    ui = fr.compose(glow=0.35)
    banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=56, maxw=840, k=kk)
    return fr.done()



if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
