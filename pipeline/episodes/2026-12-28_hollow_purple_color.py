# Episode 2026-12-28 (TREND PHYSICS #34): Gojo "Hollow Purple" filter
# (TikTok camera effect: index finger = BLUE orb, middle finger = RED orb, press them together and they merge into a
# PURPLE sphere fired at whatever is in front of the camera, usually a pet that does not react; #1 "Fresh" on Virlo
# Dec 28 2026: 402 creators/week, +5643%; MakeViral: #hollowpurple 38.8K videos / 849M views by Dec 23).
# Signature: "Blue. Red. Hollow Purple!" — blue + red orbs merging into the purple sphere, in the voice (hook + last
# line) and on screen (hook labels + HOLLOW PURPLE! burst, the merge again on the spectrum, the split back at the end).
# Physics: each rainbow colour = one wavelength (red long, blue short); eyes have three cone types (red, green, blue);
# red + blue light = the two opposite ends of the spectrum -> red and blue cones fire, green quiet; no single wavelength
# makes that pattern, so purple (magenta) is a non-spectral colour the brain invents.
# 3D scene: pipeline/3d/episodes/2026-12-28_hollow_purple_color.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-28_hollow_purple_color.js"
S = [0.0, 4.297, 9.269, 13.75, 17.549, 22.841]
TOTAL = 27.887
LOOP0 = TOTAL - 0.9
EP = 34
BLUEC = hexc("4f95ff")
PURP = hexc("c45cff")
CAPS = [
    "*Blue.* *Red.* *Hollow Purple!* But this purple is *not in the rainbow.*",
    "Each rainbow color is *one wavelength.* Red is *long,* blue is *short.*",
    "Your eyes read color with *three cone types:* red, green, blue.",
    "Hollow Purple mixes the *two opposite ends* of the rainbow.",
    "Red and blue *fire,* green stays *quiet.* One wavelength *can't* do that.",
    "So your brain *invents* a new color: *purple!* From blue... and red.",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "WHY ISN'T HOLLOW PURPLE", 56, WHITE, stroke=10)
    text(c, 540, y + 88, "IN THE RAINBOW?", 86, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    if p is None:
        return
    text(c, min(820, max(260, p[0] + dx)), min(1290, max(560, p[1] + dy)), s, size, col, stroke=8)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if T >= LOOP0:
        hook(c, 330)
        label(c, pts.get("blue"), "BLUE", BLUEC, dx=-40, dy=-90, size=52)
    elif i == 0:
        hook(c, 330 if T < 2 else 372)
        if t < 1.7:
            label(c, pts.get("blue"), "BLUE", BLUEC, dx=-40, dy=-95, size=56 * pop(t, 0.0, 0.2))
            if t > 0.7: label(c, pts.get("red"), "RED", RED, dx=40, dy=-95, size=56 * pop(t, 0.7, 0.2))
        if 1.6 < t < 2.9:
            burst(c, 540, 1190, ease((t - 1.6) / 0.25), label="HOLLOW PURPLE!", size=70, col=WHITE, fill=PURP)
        if t > 2.7 and pts.get("cat") and 150 < pts["cat"][0] < 900:
            label(c, pts["cat"], "...unbothered", WHITE, dy=-110, size=40)
    elif i == 1:
        text(c, 540, y1, "1 COLOR =", 78, WHITE)
        if t > 0.6: text(c, 540, y2, "1 WAVELENGTH", 86 * pop(t, 0.6), YEL)
        if t > 0.5: label(c, pts["red"], "RED: LONG WAVES", RED, dy=-40, size=46)
        if t > 1.3: label(c, pts["grn"], "GREEN", GREEN, dx=330, dy=-60, size=40)
        if t > 2.5: label(c, pts["blue"], "BLUE: SHORT WAVES", BLUEC, dy=40, size=46)
    elif i == 2:
        text(c, 540, y1, "YOUR EYES HAVE", 74, WHITE)
        if t > 0.5: text(c, 540, y2, "3 CONE TYPES", 86 * pop(t, 0.5), YEL)
        for k, (s, col) in enumerate([("RED", RED), ("GREEN", GREEN), ("BLUE", BLUEC)]):
            if t > 0.4 + 0.3 * k: label(c, pts["c%d" % k], s, col, dy=0, size=46)
    elif i == 3:
        text(c, 540, y1, "HOLLOW PURPLE =", 74, WHITE)
        if t > 0.6: text(c, 540, y2, "RED + BLUE", 88 * pop(t, 0.6), PURP)
        if t < 2.3:
            label(c, pts["redEnd"], "RED END", RED, dx=40, dy=-20, size=44)
            label(c, pts["blueEnd"], "BLUE END", BLUEC, dx=-40, dy=-20, size=44)
        if 0.5 < t < 2.3: label(c, pts["purple"], "OPPOSITE ENDS!", YEL, dy=-120, size=50)
        if pts.get("merged"): label(c, pts["purple"], "PURPLE", PURP, dy=-170, size=56 * pop(t, 2.3))
    elif i == 4:
        if pts.get("mix"):
            text(c, 540, y1, "RED + BLUE LIGHT:", 72, WHITE)
            text(c, 540, y2, "GREEN STAYS QUIET", 76 * pop(t, 0.3), YEL)
            label(c, pts["c0"], "FIRE!", RED, dy=-10, size=46)
            label(c, pts["c1"], "QUIET", GREEN, dy=-10, size=46)
            label(c, pts["c2"], "FIRE!", BLUEC, dy=-10, size=46)
        else:
            text(c, 540, y1, "ONE WAVELENGTH?", 76, WHITE)
            if t > 3.2: text(c, 540, y2, "NEVER THAT PATTERN", 74 * pop(t, 3.2), PINK)
            label(c, pts.get("marker"), "1 WAVELENGTH", WHITE, dy=0, size=40)
    else:
        text(c, 540, y1, "YOUR BRAIN", 78, WHITE)
        text(c, 540, y2, "INVENTS PURPLE!", 88 * pop(t, 0.3), PURP)
        if pts.get("blue"):
            label(c, pts["blue"], "BLUE", BLUEC, dx=-40, dy=-90, size=52)
            if t > 3.3: label(c, pts["red"], "RED", RED, dx=40, dy=-90, size=52)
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
