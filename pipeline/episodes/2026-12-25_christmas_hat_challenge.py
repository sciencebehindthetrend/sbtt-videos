# Episode 2026-12-25 (TREND PHYSICS #31): the "Christmas Hat Challenge"
# (Dec 2026: lie on your back, balance a Santa hat on your feet, swing your legs up and over and get the hat onto your
# head using only your feet; vidIQ outliers: @kennadmcfall 591K views = 526x median, @momandminicrew 146K = 48x,
# @xchucklesx 143K, Dec 12-17 2026).
# Signature: the Santa hat balanced on the feet, swung over and dropped onto the head + the name "Christmas Hat
# Challenge" — in the voice (hook + line 2) and on screen (hook title, the full challenge in scene 1, HAT ON! bursts).
# Physics: legs ~1/3 of body weight on a long lever pivoting at the hips; torque = weight x horizontal distance from the
# hip to the legs' centre of mass: max near the floor, ~0 straight up, past vertical gravity pulls the feet over (brake).
# Bent knees = shorter lever = easier.
# 3D scene: pipeline/3d/episodes/2026-12-25_christmas_hat_challenge.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-25_christmas_hat_challenge.js"
S = [0.0, 3.415, 7.662, 11.866, 16.966, 20.551, 25.033]
TOTAL = 29.83
LOOP0 = TOTAL - 0.9
EP = 31
CAPS = [
    "*Santa hat* on your head... using *only your feet?*",
    "The *Christmas Hat Challenge!* Hat on your toes, *swing it over.*",
    "Your legs: *a third of your weight* on a *long lever.* Pivot: *your hips.*",
    "Near the floor: *far from the pivot.* *Max torque.* Abs scream!",
    "Straight up: *above the pivot.* Torque: *almost zero.*",
    "Past vertical, *gravity pulls your feet over.* Brake... *drop the hat!*",
    "Bent knees = *shorter lever.* Can you do it with *straight legs?*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y, q=True):
    text(c, 540, y, "SANTA HAT ON YOUR HEAD", 64, WHITE, stroke=10)
    text(c, 540, y + 86, "ONLY YOUR FEET?", 92, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(860, max(220, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def torque_meter(c, f, x=930, y0=540, y1=880):
    """vertical TORQUE gauge, f in [0, 1]"""
    rrect(c, x - 38, y0, 76, y1 - y0, 38)
    src(c, (1, 1, 1, 0.1)); c.fill_preserve(); c.set_line_width(5); src(c, (1, 1, 1, 0.85)); c.stroke()
    f = clamp(f)
    fy = y1 - 18 - f * (y1 - y0 - 36)
    col = ORANGE if f > 0.6 else (GREEN if f < 0.25 else YEL)
    rrect(c, x - 22, fy, 44, y1 - 18 - fy + 0.1, 16); src(c, col); c.fill()
    circle(c, x, fy, 28, col, ow=6)
    text(c, x, y0 - 34, "TORQUE", 32, WHITE, stroke=6)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 330)
    elif i == 0:
        hook(c, 330 if T < 2 else 372)
    elif i == 1:
        text(c, 540, y1, "CHRISTMAS HAT", 84, YEL)
        text(c, 540, y2, "CHALLENGE!", 84 * pop(t, 0.0), WHITE)
        if pts.get("landed") is not None:
            k = ease(pts["landed"] / 0.25)
            burst(c, 540, 650, k, label="HAT ON!", size=86, col=YEL, fill=RED)
    elif i == 2:
        text(c, 540, y1, "LEGS = 1/3 OF YOU", 74, WHITE)
        if t > 1.9: text(c, 540, y2, "ON A LONG LEVER", 70 * pop(t, 1.9), YEL)
        if t > 0.9: label(c, pts["com"], "LEG WEIGHT", ORANGE, dy=-70, size=42)
        if t > 2.6: label(c, pts["pivot"], "PIVOT: HIPS", YEL, dx=-20, dy=90, size=44)
    elif i == 3:
        text(c, 540, y1, "FAR FROM THE PIVOT", 70, WHITE)
        if t > 2.2: text(c, 540, y2, "= MAX TORQUE", 76 * pop(t, 2.2), ORANGE)
        label(c, pts["lever"], "LEVER ARM", YEL, dy=80, size=42)
        if t > 3.4: text(c, 500, 640, "ABS SCREAM!", 56 * pop(t, 3.4), PINK, stroke=9)
        torque_meter(c, pts.get("torque", 1))
    elif i == 4:
        text(c, 540, y1, "STRAIGHT UP", 80, CYAN)
        if pts.get("vertical"): text(c, 540, y2, "TORQUE = ALMOST 0", 66 * pop(t, 1.8), WHITE)
        if pts.get("vertical"): label(c, pts["com"], "ABOVE THE PIVOT", CYAN, dx=-190, size=40)
        torque_meter(c, max(0.0, pts.get("torque", 0)))
    elif i == 5:
        text(c, 540, y1, "PAST VERTICAL...", 74, WHITE)
        if t > 1.0 and pts.get("landed") is None: text(c, 540, y2, "GRAVITY PULLS OVER", 62 * pop(t, 1.0), PINK)
        if pts.get("brake"): label(c, pts["pivot"], "BRAKE!", ORANGE, dx=120, dy=60, size=50)
        if pts.get("landed") is not None:
            text(c, 540, y2, "DROP THE HAT!", 74, YEL)
            k = ease(pts["landed"] / 0.25)
            burst(c, 540, 680, k, label="HAT ON!", size=86, col=YEL, fill=RED)
    else:
        if pts.get("bent"):
            text(c, 540, y1, "BENT KNEES", 80, CYAN)
            if t > 0.6: text(c, 540, y2, "= SHORTER LEVER", 70 * pop(t, 0.6), WHITE)
            if t > 0.8: label(c, pts["com"], "EASIER", GREEN, dy=-80, size=46)
        else:
            text(c, 540, y1, "CAN YOU DO IT", 74, WHITE)
            text(c, 540, y2, "WITH STRAIGHT LEGS?", 66 * pop(t, 2.2), YEL)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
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
