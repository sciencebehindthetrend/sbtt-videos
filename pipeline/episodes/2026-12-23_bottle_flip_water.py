# Episode 2026-12-23 (TREND PHYSICS #29): Bottle flip — the 2016 water-bottle-flip challenge is back in December 2026
# (couples, friends and families flipping water / protein-shake bottles to land them upright; vidIQ outliers: @roccoandmaddie
# 26.4M, House of Highlights 7.5M, "Last Color Standing" bottle-flip game 9M; "2026 is the new 2016" nostalgia).
# Signature: the flip landing upright — in the voice ("Bottle flip!" hook, "...sticks the landing!", "your bottle flip
# sticks!") and on screen (title BOTTLE FLIP!, the flip itself, the STICKS! burst on the landing).
# Physics (Dekker et al., Am. J. Phys. 2018): empty or full, the bottle spins like a rigid body at a steady rate; with
# ~1/3 water the water spreads to both ends in flight, the moment of inertia grows, the spin (angular momentum) is
# conserved, so the rotation slows down and the bottle almost hangs upright as it lands on its base.
# 3D scene: pipeline/3d/episodes/2026-12-23_bottle_flip_water.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-23_bottle_flip_water.js"
S = [0.0, 4.13, 8.69, 11.66, 15.61, 20.62, 23.87]
TOTAL = 27.65
LOOP0 = TOTAL - 0.9
EP = 29
CAPS = [
    "*Bottle flip!* Why does it only land with *a little water?*",
    "Empty or full, it spins like a *solid stick,* at a *steady speed.*",
    "So it keeps turning... and *crashes on its side.*",
    "About *a third of water:* it *spreads out* to both ends.",
    "Mass far from the middle *resists spinning,* so it turns *much slower.*",
    "It almost *hangs upright...* and *sticks the landing!*",
    "Just *a little water,* and your *bottle flip sticks!*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "BOTTLE FLIP!", 92, YEL, stroke=11)
    text(c, 540, y + 92, "WHY A LITTLE WATER?", 64, WHITE, stroke=10)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(860, max(220, p[0] + dx)), min(1300, max(540, p[1] + dy)), s, size, col, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if i == 0:
        hook(c, 330 if T < 2 else 372)
        if "fill" in pts and T > 2.6: label(c, pts["fill"], "A LITTLE WATER", CYAN, dx=190, size=42)
    elif i == 1:
        text(c, 540, y1, "EMPTY OR FULL", 74, WHITE)
        if t > 1.5: text(c, 540, y2, "= STEADY SPIN", 74 * pop(t, 1.5), CYAN)
        label(c, pts["e"], "EMPTY", PURPLE, dy=40, size=46)
        label(c, pts["f"], "FULL", ORANGE, dy=40, size=46)
    elif i == 2:
        text(c, 540, y1, "KEEPS TURNING...", 72, WHITE)
        if pts.get("crash"):
            text(c, 540, y2, "SIDE FIRST", 74, PINK)
            k = ease((t - 1.45) / 0.3)
            burst(c, 540, 650, k, label="CRASH!", size=80, col=WHITE, fill=RED)
    elif i == 3:
        if pts.get("third"):
            text(c, 540, y1, "ABOUT", 70, WHITE); text(c, 540, y2, "1/3 WATER", 84 * pop(t, 0.0), CYAN)
            label(c, pts["fill"], "1/3", CYAN, dx=110, size=60)
        else:
            text(c, 540, y1, "WATER SPREADS", 76, CYAN); text(c, 540, y2, "TO BOTH ENDS", 70, WHITE)
    elif i == 4:
        if pts["sp"] < 0.5:
            text(c, 540, y1, "WATER IN THE MIDDLE", 62, WHITE); text(c, 540, y2, "= FAST SPIN", 76, ORANGE)
            label(c, pts["c"], "FAST", ORANGE, size=56)
        else:
            text(c, 540, y1, "MASS SPREAD OUT", 70 * pop(t, 1.4), CYAN); text(c, 540, y2, "= SLOWER SPIN", 76 * pop(t, 1.4), YEL)
            label(c, pts["c"], "SLOW", CYAN, size=56)
    elif i == 5:
        text(c, 540, y1, "ALMOST HANGS", 76, WHITE); text(c, 540, y2, "UPRIGHT...", 76, CYAN)
        if pts.get("stick"):
            k = ease((t - 2.2) / 0.3)
            burst(c, 540, 650, k, label="STICKS!", size=88, col=YEL, fill=PINK)
    else:
        if T < LOOP0:
            text(c, 540, y1, "JUST A LITTLE WATER", 64, CYAN)
            text(c, 540, y2, "BOTTLE FLIP!", 88 * pop(t, 0.8), YEL, stroke=11)
            if t > 0.6: label(c, pts["fill"], "1/3", CYAN, dx=100, size=56)
        else:
            hook(c, 330)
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
