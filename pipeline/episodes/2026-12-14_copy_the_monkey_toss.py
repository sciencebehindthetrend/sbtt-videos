# Episode 2026-12-14 (TREND PHYSICS #20): "Copy the Monkey" challenge — why the tossed monkey lands in crazy poses.
# CoM follows a smooth parabola while the toy spins/flails; on landing the body stops and the floppy limbs keep going
# (inertia); a tiny change in the toss = different spin = different pose.
# 3D scene: pipeline/3d/episodes/2026-12-14_copy_the_monkey_toss.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-14_copy_the_monkey_toss.js"   # relative to pipeline/3d
S = [0.0, 4.098, 10.051, 14.725, 19.931, 24.839]
TOTAL = 29.274
EP = 20
CAPS = [
    "*Copy the monkey!* Why does it land in such *crazy poses?*",
    "It spins and flails, but its *center of mass* flies a *smooth arc.*",
    "Gravity speeds up *every part equally:* spinning *can't bend* the arc.",
    "It lands: the body *stops,* the floppy limbs *keep going.* That's *inertia.*",
    "A *tiny change* in the toss = a different spin = a *totally different pose.*",
    "Nobody can predict it. *Freeze...* and *copy the monkey!*",
]
HOOK = ("WHY SUCH", "CRAZY POSES?")
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, HOOK[0], 62, WHITE, stroke=10)
    text(c, 540, y + 76, HOOK[1], 76, YEL, stroke=10)


def sburst(c, cx, cy, k, label, size, sc0=0.65, col=YEL, fill=PINK):
    if k <= 0: return
    sc = sc0 * (0.5 + 0.5 * ease(k) + 0.06 * math.sin(k * 20) * (1 - clamp(k)))
    n = 14
    c.new_path()
    for j in range(2 * n):
        r = (165 if j % 2 == 0 else 112) * sc
        a = math.pi * j / n + 0.1
        x, y = cx + r * 1.6 * math.cos(a), cy + r * 0.82 * math.sin(a)
        (c.move_to if j == 0 else c.line_to)(x, y)
    c.close_path()
    src(c, fill); c.fill_preserve(); c.set_line_width(7); src(c, INK); c.stroke()
    text(c, cx, cy, label, size * sc / sc0, col, stroke=8)


def label(c, p, s, col, dx=0, dy=0, size=46, anchor="c"):
    x = min(930, max(150, p[0] + dx))
    text(c, x, p[1] + dy, s, size, col, anchor=anchor, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 345
    if i == 0:
        hook(c, 330 if T < 2 else 360)
        tl = pts.get("tl", 0.9)
        if t >= tl - 0.05:
            sburst(c, 540, 575, clamp((t - tl + 0.05) / 0.2), "COPY THE MONKEY!", 44, sc0=0.75)
    elif i == 1:
        text(c, 540, ty_, "SPINS + FLAILS...", 62, WHITE)
        if t > 1.2:
            dx, dy = pts["dot"]; k = ease((t - 1.2) / 0.3)
            label(c, (dx, dy), "CENTER OF MASS", YEL, dy=(-95 if dy > 640 else 95), size=46 * (0.7 + 0.3 * k))
        if t > 3.2:
            text(c, 540, 430, "...BUT A SMOOTH ARC", 60 * (0.8 + 0.2 * ease((t - 3.2) / 0.3)), YEL)
    elif i == 2:
        text(c, 540, ty_, "GRAVITY: SAME FOR", 58, WHITE)
        text(c, 540, 420, "EVERY PART", 66, PINK)
        if pts.get("ka", 0) > 0.6 and t > 2.6:
            text(c, 540, 500, "SPIN CAN'T BEND IT", 54 * (0.8 + 0.2 * ease((t - 2.6) / 0.3)), YEL)
    elif i == 3:
        text(c, 540, ty_, "LANDING (SLOW-MO)", 58, WHITE)
        if pts.get("landed"):
            tau = pts.get("tau", 0)
            bx, by = pts["body"]
            if 0.05 < tau <= 1.2:
                text(c, 540, 430, "BODY: STOPS", 58 * (0.8 + 0.2 * ease(tau / 0.2)), ORANGE)
            if tau > 0.35:
                text(c, 540, 1180, "LIMBS: KEEP GOING!", 58 * (0.8 + 0.2 * ease((tau - 0.35) / 0.2)), CYAN)
            if tau > 1.2:
                sburst(c, 540, 530, clamp((tau - 1.2) / 0.15), "INERTIA!", 46, sc0=0.6)
    elif i == 4:
        text(c, 540, ty_, "TINY CHANGE IN THE TOSS", 56, WHITE)
        u = pts.get("u", 0)
        ax, ay = pts["lA"]; bx, by = pts["lB"]
        if t > 0.2:
            text(c, max(150, ax), max(500, ay), "SPIN", 42, YEL, stroke=7)
            text(c, min(800, bx), max(500, by), "A BIT MORE SPIN", 42, CYAN, stroke=7)
        if t > 3.3:
            text(c, 540, 430, "= A NEW POSE!", 66 * (0.8 + 0.2 * ease((t - 3.3) / 0.3)), YEL)
    elif i == 5:
        if not pts.get("loopOut"):
            if t < 0.9:
                text(c, 540, ty_, "NOBODY CAN PREDICT IT", 58, WHITE)
            elif t < 2.0:
                text(c, 540, ty_, "FREEZE!", 84 * (0.8 + 0.2 * ease((t - 0.9) / 0.25)), CYAN)
            else:
                sburst(c, 540, 395, clamp((t - 2.0) / 0.2), "COPY THE MONKEY!", 40, sc0=0.68)
        else:
            hook(c, 360)
    ui = fr.compose(glow=0.35)
    banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=52, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
