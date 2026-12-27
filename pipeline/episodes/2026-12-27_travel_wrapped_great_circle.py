# Episode 2026-12-27 (TREND PHYSICS #33): "2026 Travel Wrapped"
# (year-end recap: a little plane draws each trip of the year as a glowing curved line across a spinning 3D globe, the
# lines fanning out from home like a spider web; Fresh on Virlo Dec 27 2026 (+191%, first seen Dec 7);
# trendsbymasterhooks "Travel Wrapped flight map recap": 12.5M total views, top example @sophieraiin 702K).
# Signature: the plane drawing curved flight lines on the spinning globe + "Travel Wrapped" — in the voice (hook + last
# line) and on screen (hook title, the plane drawing the lines in the hook, web scene and ending).
# Physics: shortest route on a sphere = great-circle arc (circle centred on Earth's centre) = a string pulled tight over
# a globe. On a flat map it bends toward the pole: New York -> Tokyo tops out near 70 N over northern Alaska.
# Flying east, the jet stream (fast west-to-east wind at cruise altitude) pushes you: often about an hour faster.
# 3D scene: pipeline/3d/episodes/2026-12-27_travel_wrapped_great_circle.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-27_travel_wrapped_great_circle.js"
S = [0.0, 3.117, 5.721, 11.375, 17.563, 24.327]
TOTAL = 29.295
LOOP0 = TOTAL - 0.9
EP = 33
CAPS = [
    "Why do your *Travel Wrapped* flight lines *curve?*",
    "It's *not a detour.* Earth is a *ball.*",
    "On a ball, the shortest route is a *great circle:* a *string pulled tight.*",
    "Flatten it onto a map: it *bends toward the pole.* New York to Tokyo flies over *Alaska!*",
    "Flying east, the *jet stream* pushes you. Often *an hour faster* than flying west.",
    "The curve is *the shortcut.* Why does your *Travel Wrapped* curve?",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "WHY DO YOUR TRAVEL WRAPPED", 54, WHITE, stroke=10)
    text(c, 540, y + 86, "FLIGHT LINES CURVE?", 84, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    if p is None:
        return
    text(c, min(800, max(250, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 330)
    elif i == 0:
        hook(c, 330 if T < 2 else 372)
        if T > 1.2: label(c, pts["ny"], "HOME", PINK, dy=70, size=44)
    elif i == 1:
        text(c, 540, y1, "NOT A DETOUR.", 76, WHITE)
        if t > 0.9: text(c, 540, y2, "EARTH IS A BALL!", 84 * pop(t, 0.9), YEL)
    elif i == 2:
        text(c, 540, y1, "SHORTEST ROUTE =", 70, WHITE)
        if t > 1.7: text(c, 540, y2, "A GREAT CIRCLE", 84 * pop(t, 1.7), CYAN)
        label(c, pts["ny"], "NEW YORK", PINK, dy=60, size=42)
        label(c, pts["tyo"], "TOKYO", YEL, dy=60, size=42)
        if 0.3 < t < 1.7: label(c, pts["gcMid"], "STRING PULLED TIGHT", WHITE, dy=-70, size=44)
        if pts.get("ringOn") and t < 3.6: label(c, pts["core"], "EARTH'S CENTER", CYAN, dy=70, size=42)
        if pts.get("cmp"):
            label(c, pts["gcMid"], "SHORTEST", YEL, dy=-70, size=48)
            if t > 4.4: label(c, pts["linMid"], "LONGER", PINK, dy=70, size=48)
    elif i == 3:
        text(c, 540, y1, "ON A FLAT MAP...", 74, WHITE)
        if t > 1.2: text(c, 540, y2, "IT BENDS TO THE POLE", 74 * pop(t, 1.2), YEL)
        if pts.get("flat"):
            label(c, pts["ny"], "NEW YORK", PINK, dy=55, size=40)
            label(c, pts["tyo"], "TOKYO", YEL, dy=55, size=40)
            label(c, pts["linMid"], "LOOKS STRAIGHT", PINK, dx=-40, dy=105, size=40)
        if t > 2.6: label(c, pts["alaska"], "OVER ALASKA!", YEL, dy=-70, size=50)
    elif i == 4:
        text(c, 540, y1, "FLYING EAST?", 76, WHITE)
        if t > 0.6: text(c, 540, y2, "THE JET STREAM PUSHES", 66 * pop(t, 0.6), CYAN)
        if 0.6 < t < 1.8: label(c, pts["jet"], "JET STREAM", CYAN, dy=-80, size=48)
        if pts.get("eastOn"):
            if pts.get("east") and t < 3.3: label(c, pts["east"], "EAST: PUSHED", PINK, dy=-70, size=44)
            if pts.get("west"): label(c, pts["west"], "WEST: HEADWIND", YEL, dy=75, size=44)
        if pts.get("hour"):
            k = ease((t - 3.9) / 0.25)
            if t < 5.6: burst(c, 540, 700, k, label="1 HOUR FASTER!", size=62, col=YEL, fill=PINK)
    else:
        text(c, 540, y1, "THE CURVE IS", 76, WHITE)
        text(c, 540, y2, "THE SHORTCUT!", 88 * pop(t, 0.3), YEL)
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
