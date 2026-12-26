# Episode 2026-12-26 (TREND PHYSICS #32): the "Merry Christmas candle game"
# (Christmas party game: blow out a row of tea lights in one breath just by SAYING "Merry Christmas" at them; popular on
# TikTok since Dec 2024 (Demi Moore & daughters, Marie Claire 28 Dec 2024) and back in the Dec 2026 party-game wave:
# vidIQ outlier @denise.rodri "Merry Christmas Candle Game.. rating each family member" 140K = 47x median, Dec 24 2026).
# Signature: "Merry Christmas!" said at the candles + the candles going out one by one — in the voice (hook, line 2,
# last line) and on screen (hook title, MER-RY CHRIST-MAS! word pops, burst, captions).
# Physics: flame = burning wax vapour; air pushing it off the wick faster than it burns back kills it. "Merry" = voiced,
# little airflow, M through the nose. "Christmas": K = burst of air, S = narrow fast jet. A jet spreads and slows with
# distance, so far candles survive; leaning in lets the candles meet the jet while it is fast.
# 3D scene: pipeline/3d/episodes/2026-12-26_merry_christmas_candle_game.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-26_merry_christmas_candle_game.js"
S = [0.0, 4.005, 7.562, 12.356, 16.275, 21.133, 25.181]
TOTAL = 29.914
LOOP0 = TOTAL - 0.9
EP = 32
CAPS = [
    "Blow out every candle just by saying *Merry Christmas?*",
    "The *Merry Christmas candle game!* One breath, *one row.*",
    "Flame = *wax vapor burning.* Blow it off the wick *faster than it burns back.*",
    "But *Merry* barely moves air. The *M* leaks out of *your nose!*",
    "The power is in *Christmas!* The *K* pops a burst. The *S* fires a *jet.*",
    "That jet *spreads and slows,* so the *far candles survive.*",
    "Lean in, *punch the K.* Can you get them all with *Merry Christmas?*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "BLOW THEM ALL OUT BY SAYING", 52, WHITE, stroke=10)
    text(c, 540, y + 86, "\"MERRY CHRISTMAS\"?", 84, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(860, max(220, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def air_meter(c, f, x=150, y0=560, y1=900):
    """vertical AIR PUSH gauge, f in [0, 1]"""
    rrect(c, x - 38, y0, 76, y1 - y0, 38)
    src(c, (1, 1, 1, 0.1)); c.fill_preserve(); c.set_line_width(5); src(c, (1, 1, 1, 0.85)); c.stroke()
    f = clamp(f)
    fy = y1 - 18 - f * (y1 - y0 - 36)
    col = ORANGE if f > 0.6 else (CYAN if f < 0.25 else YEL)
    rrect(c, x - 22, fy, 44, y1 - 18 - fy + 0.1, 16); src(c, col); c.fill()
    circle(c, x, fy, 28, col, ow=6)
    text(c, x, y0 - 34, "AIR", 34, WHITE, stroke=6)


def words(c, tw, y=650):
    """MER-RY CHRIST-MAS! popping word by word (tw = time since the player starts saying it)"""
    syl = [("MER", 0.0, WHITE), ("RY", 0.2, WHITE), ("CHRIST", 0.45, YEL), ("MAS!", 0.75, YEL)]
    xs = [170, 300, 530, 840]
    for (s, t0, col), x in zip(syl, xs):
        if tw > t0:
            text(c, x, y + (0 if col == WHITE else -10), s, (54 if col == WHITE else 78) * pop(tw, t0, 0.2), col, stroke=9)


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
        text(c, 540, y1, "THE MERRY CHRISTMAS", 70, WHITE)
        text(c, 540, y2, "CANDLE GAME!", 84 * pop(t, 0.0), YEL)
        if pts.get("words"): words(c, pts["tw"], y=1000)
        if pts.get("survive"):
            for p in pts["survive"][:1]:
                label(c, p, "SURVIVORS", CYAN, dy=-90, size=44)
    elif i == 2:
        text(c, 540, y1, "FLAME = BURNING", 70, WHITE)
        text(c, 540, y2, "WAX VAPOR", 84 * pop(t, 0.3), ORANGE)
        if 0.8 < t < 2.4: label(c, pts["wick"], "WICK", WHITE, dx=-170, dy=40, size=44)
        if 1.2 < t < 2.4: label(c, pts["flame"], "WAX VAPOR BURNS", ORANGE, dy=-170, size=44)
        if pts.get("gust"): label(c, pts["flame"], "PUSHED OFF THE WICK", CYAN, dy=-170, size=44)
        if pts.get("out"): label(c, pts["flame"], "OUT!", PINK, dy=-150, size=72)
    elif i == 3:
        text(c, 540, y1, "\"MERRY\" =", 74, WHITE)
        text(c, 540, y2, "BARELY ANY AIR", 76 * pop(t, 0.4), CYAN)
        if t < 1.2: text(c, 540, 1180, "MER-RY...", 66 * pop(t, 0.0), WHITE, stroke=9)
        if pts.get("noseOn"): text(c, 540, 1180, "M = AIR OUT THE NOSE", 50, CYAN, stroke=8)
        air_meter(c, pts.get("push", 0.08))
    elif i == 4:
        text(c, 540, y1, "THE POWER IS IN", 70, WHITE)
        text(c, 540, y2, "\"CHRISTMAS\"!", 84 * pop(t, 0.0), YEL)
        if pts.get("k"):
            k = ease((t - 1.85) / 0.25)
            burst(c, 470, 680, k, label="K = BURST!", size=66, col=YEL, fill=RED)
        if pts.get("s"):
            k = ease((t - 3.15) / 0.25)
            burst(c, 470, 680, k, label="S = JET!", size=72, col=WHITE, fill=PINK)
        air_meter(c, pts.get("push", 0.1))
    elif i == 5:
        text(c, 540, y1, "THE JET SPREADS", 74, WHITE)
        if t > 1.0: text(c, 540, y2, "AND SLOWS DOWN", 74 * pop(t, 1.0), CYAN)
        if t > 0.5: label(c, pts["near"], "FAST", ORANGE, dy=-60, size=48)
        if t > 1.1: label(c, pts["far"], "SLOW", CYAN, dy=-60, size=48)
        if pts.get("survive"): label(c, pts["survive"][1], "SURVIVE!", GREEN, dy=90, size=50)
    else:
        if not pts.get("allOut"):
            text(c, 540, y1, "LEAN IN...", 80, WHITE)
            if t > 0.9: text(c, 540, y2, "PUNCH THE K!", 80 * pop(t, 0.9), YEL)
        else:
            text(c, 540, y1, "CAN YOU GET THEM ALL", 64, WHITE)
            text(c, 540, y2, "WITH \"MERRY CHRISTMAS\"?", 64 * pop(t, 2.2), YEL)
            k = ease((t - 2.15) / 0.25)
            if t < 2.9: burst(c, 540, 700, k, label="ALL OUT!", size=84, col=YEL, fill=RED)
    ui = fr.compose(glow=0.35)
    if T < LOOP0: banner(ui, f"TREND PHYSICS #{EP}", T)
    if CTA_A <= T < CTA_B:
        pill(ui, f"FOLLOW: TREND PHYSICS #{EP + 1} TOMORROW", 1300, k=ease((T - CTA_A) / 0.3))
    ci = max(j for j in range(len(S)) if S[j] - 0.1 <= T)
    kk = 1.0 if ci == 0 else ease((T - (S[ci] - 0.1)) / 0.25)
    caption(ui, CAPS[ci], y=1440, size=50 if len(CAPS[ci]) < 70 else 46, maxw=900, k=kk)
    return fr.done()


if __name__ == "__main__":
    os.makedirs("out", exist_ok=True)
    if sys.argv[1] == "still":
        render3d.stills(EP_JS, ui_frame, [float(a) for a in sys.argv[2:]], "out/stills.jpg")
    else:
        render3d.video(EP_JS, ui_frame, TOTAL, "voice_music.wav", "out/episode.mp4")
