# Episode 2026-12-22 (TREND PHYSICS #28): Piggyback flip — friends and couples try to flip from a piggyback ride over the
# carrier's shoulder into a landing; some succeed, most don't (Rising on Virlo, #3 trend of December 2026).
# Signature: the piggyback flip itself — in the voice ("The piggyback flip!", hook + ending) and on screen (title + the flip).
# Physics: the bent carrier's shoulder is a pivot; once the rider's centre of mass passes over it, gravity tips them into a
# spin; in the air no torque acts, so the spin (angular momentum) is locked in; tucking lowers the moment of inertia, so
# the same spin turns faster (skater); stretched out, you under-rotate and land on your back.
# 3D scene: pipeline/3d/episodes/2026-12-22_piggyback_flip.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-22_piggyback_flip.js"
S = [0.0, 3.25, 6.84, 10.61, 14.9, 19.3, 22.97]
TOTAL = 26.6
LOOP0 = TOTAL - 0.9
EP = 28
CAPS = [
    "The *piggyback flip!* How do you land it *on your feet?*",
    "Your partner bends forward. Their shoulder becomes a *pivot.*",
    "Once your hips pass over it, *gravity* tips you into a *spin.*",
    "In the air, nothing can add spin. Your spin is *locked in.*",
    "Tuck your knees: the same spin turns you *faster,* like a *skater.*",
    "Stay stretched out, and you land *before you come round.* Ouch.",
    "So *tuck tight,* and stick the *piggyback flip!*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "PIGGYBACK FLIP!", 84, YEL, stroke=11)
    text(c, 540, y + 90, "HOW DO YOU LAND IT?", 66, WHITE, stroke=10)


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
    elif i == 1:
        if t < 1.6:
            text(c, 540, y1, "PARTNER", 76, WHITE); text(c, 540, y2, "BENDS FORWARD", 70, YEL)
        else:
            text(c, 540, y1, "SHOULDER", 76, WHITE); text(c, 540, y2, "= PIVOT", 84 * pop(t, 1.6), YEL)
        if "pivot" in pts: label(c, pts["pivot"], "PIVOT", YEL, dy=-70, size=48)
    elif i == 2:
        if not pts.get("over"):
            text(c, 540, y1, "HIPS GO OVER", 74, WHITE); text(c, 540, y2, "THE PIVOT...", 74, YEL)
        else:
            text(c, 540, y1, "GRAVITY", 80, PINK); text(c, 540, y2, "TIPS YOU OVER!", 74 * pop(t, 1.4), WHITE)
        label(c, pts["g"], "GRAVITY", PINK, dx=140, dy=40, size=44)
        label(c, pts["pivot"], "PIVOT", YEL, dx=-160, dy=-20, size=42)
    elif i == 3:
        text(c, 540, y1, "NO TORQUE IN THE AIR", 62, WHITE)
        if t > 1.6: text(c, 540, y2, "SPIN: LOCKED IN", 76 * pop(t, 1.6), CYAN)
        label(c, pts["spin"], "SPIN", CYAN, dy=-40, size=46)
    elif i == 4:
        if pts["tuck"] < 0.5:
            text(c, 540, y1, "STRETCHED", 80, WHITE); text(c, 540, y2, "= SLOW SPIN", 76, CYAN)
        else:
            text(c, 540, y1, "TUCKED", 84 * pop(t, 1.9), YEL); text(c, 540, y2, "= FAST SPIN", 76 * pop(t, 1.9), ORANGE)
        if t > 3.0: label(c, pts["bot"], "LIKE A SKATER", WHITE, dy=70, size=50)
    elif i == 5:
        text(c, 540, y1, "STAY STRETCHED?", 72, WHITE)
        if pts.get("land"):
            text(c, 540, y2, "TOO SLOW...", 74, PINK)
            k = ease((t - 2.25) / 0.25)
            text(c, 540, 1150, "OUCH!", 96 * (0.6 + 0.4 * k), RED, stroke=12)
    else:
        if T < LOOP0:
            text(c, 540, y1, "TUCK TIGHT", 80, YEL)
            if pts.get("stick"): text(c, 540, y2, "STICK IT!", 92 * pop(t, 2.05), GREEN, stroke=11)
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
