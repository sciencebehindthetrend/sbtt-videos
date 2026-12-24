# Episode 2026-12-24 (TREND PHYSICS #30): "Don't let the bells jingle!" — the "Silent Night" Christmas party game
# (Dec 2026: family and friends pass a strand of jingle bells from hand to hand without letting it ring; anyone who
# jingles is out; Christmas party-game wave, vidIQ outliers: @jkhlh25 "Silent Night Game" 318K views = 217x median).
# Signature: "Don't let the bells jingle!" — in the voice (hook) and on screen (hook title, JINGLE! bursts on every hit,
# the slow careful hand-off of the strand), plus a synthetic jingle SFX on each hit.
# Physics: a jingle bell = hollow shell + loose ball. Jerk it and the ball stays put (inertia) until the wall slams into
# it -> ring. Steady speed is silent; a sudden change of speed rings it. Slow + smooth = tiny accelerations = gentle roll.
# 3D scene: pipeline/3d/episodes/2026-12-24_jingle_bells_inertia.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-24_jingle_bells_inertia.js"
S = [0.0, 3.543, 8.174, 13.615, 17.905, 22.77, 26.057]
TOTAL = 29.489
LOOP0 = TOTAL - 0.9
EP = 30
CAPS = [
    "*Don't let the bells jingle!* Why is it *so hard?*",
    "Each bell: a *hollow shell* with a *loose metal ball* inside.",
    "Jerk it: the ball *stays put.* *Inertia!* Then the shell *slams into it.*",
    "Not *speed...* a *sudden change* in speed rings the bell.",
    "Slow and smooth: the ball *rolls gently,* barely tapping.",
    "*No swinging,* or the bells *knock into each other.*",
    "Can you pass it *without a single jingle?*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y, q=True):
    text(c, 540, y, "DON'T LET THE", 66, WHITE, stroke=10)
    text(c, 540, y + 88, "BELLS JINGLE!", 92, YEL, stroke=11)
    if q: text(c, 540, y + 172, "WHY SO HARD?", 58, CYAN, stroke=9)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(860, max(220, p[0] + dx)), min(1300, max(560, p[1] + dy)), s, size, col, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 330)
    elif i == 0:
        hook(c, 330 if T < 2 else 372, q=T < 2)
    elif i == 1:
        text(c, 540, y1, "HOLLOW SHELL", 78, YEL)
        if t > 1.8: text(c, 540, y2, "+ LOOSE BALL", 74 * pop(t, 1.8), CYAN)
        label(c, pts["shell"], "SHELL", YEL, dx=-60, dy=-40, size=44)
        if t > 1.8: label(c, pts["ball"], "BALL", CYAN, dx=150, size=44)
    elif i == 2:
        text(c, 540, y1, "JERK IT...", 76, WHITE)
        if t > 1.7: text(c, 540, y2, "BALL STAYS PUT", 70 * pop(t, 1.7), CYAN)
        if pts.get("slowmo"): text(c, 200, 580, "SLOW-MO", 40, WHITE, stroke=6)
        if 1.9 < t < 4.4: label(c, pts["ball"], "INERTIA", CYAN, dy=110, size=50)
        if pts.get("hit"):
            k = ease((t - 4.45) / 0.25)
            burst(c, 540, 640, k, label="JINGLE!", size=86, col=YEL, fill=RED)
    elif i == 3:
        if pts.get("steady"):
            text(c, 540, y1, "STEADY SPEED", 76, WHITE); text(c, 540, y2, "= SILENT", 76 * pop(t, 0.6), CYAN)
            if t > 0.6: label(c, pts["ball"], "SHHH...", CYAN, dx=-240, size=46)
        else:
            text(c, 540, y1, "SUDDEN STOP", 76, WHITE); text(c, 540, y2, "= CHANGE IN SPEED", 62, ORANGE)
            if pts.get("hit"):
                k = ease((t - 2.75) / 0.25)
                burst(c, 540, 650, k, label="JINGLE!", size=86, col=YEL, fill=RED)
    elif i == 4:
        text(c, 540, y1, "SLOW + SMOOTH", 76, CYAN)
        if pts.get("glide"):
            if t > 1.0: text(c, 540, y2, "= GENTLE ROLL", 70 * pop(t, 1.0), WHITE)
            if t > 1.2: label(c, pts["c"], "barely taps", CYAN, size=44)
        else:
            text(c, 540, y2, "= NO JINGLE", 74, GREEN)
    elif i == 5:
        text(c, 540, y1, "NO SWINGING!", 84, PINK)
        if t > 1.2: text(c, 540, y2, "BELLS KNOCK", 70, WHITE)
        if pts.get("knock") is not None:
            k = ease(pts["knock"] / 0.2)
            burst(c, 540, 680, k, label="JINGLE!", size=72, col=YEL, fill=RED)
    else:
        text(c, 540, y1, "CAN YOU PASS IT", 70, WHITE)
        text(c, 540, y2, "WITHOUT A JINGLE?", 70 * pop(t, 0.4), YEL)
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
