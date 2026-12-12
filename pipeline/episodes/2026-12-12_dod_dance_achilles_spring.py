# Episode 2026-12-12 (TREND PHYSICS #18): D.O.D. dance ("I ain't never ran") — the Achilles tendon is a spring.
# 3D scene: pipeline/3d/episodes/2026-12-12_dod_dance_achilles_spring.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav):
#   python3 <this file> still 0.1 3.0 6.5 ...   -> out/stills.jpg
#   python3 <this file> video                   -> out/episode.mp4
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-12_dod_dance_achilles_spring.js"   # relative to pipeline/3d
S = [0.0, 5.613, 8.686, 11.674, 16.305, 21.127]
TOTAL = 25.946
EP = 18
CAPS = [
    "*D.O.D. dance!* Why is the bounce so *easy?*",
    "There's a *spring* in your heel: the *Achilles tendon.*",
    "Land on your toes: your *weight stretches* it.",
    "Push off: it *snaps back,* returning about *90%* of the energy.",
    "Your *calf* just *holds steady.* *Kangaroos* do the same!",
    "Leap out, leap in, arms up: *I ain't never ran!*",
]
HOOK = "WHY IS THE BOUNCE SO EASY?"
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL
STEPS = {"bounce": "SPRINGY STEPS", "kneeR": "HIGH KNEE!", "kneeL": "HIGH KNEE!", "kick": "KICK!"}


def energy_meter(c, e, x=920, y0=600, y1=900, label="STORED\nENERGY"):
    """vertical tank (kept above y=900, clear of the right-side safe zone)"""
    rrect(c, x - 34, y0, 68, y1 - y0, 34)
    src(c, (1, 1, 1, 0.10)); c.fill_preserve(); c.set_line_width(5); src(c, (1, 1, 1, 0.85)); c.stroke()
    fy = y1 - 8 - e * (y1 - y0 - 16)
    if e > 0.02:
        rrect(c, x - 22, fy, 44, y1 - 8 - fy, 22); src(c, mix(YEL, ORANGE, e)); c.fill()
    l1, l2 = label.split("\n")
    text(c, x - 10, y0 - 84, l1, 40, WHITE, stroke=7); text(c, x - 10, y0 - 38, l2, 40, YEL, stroke=7)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    L = (S[i + 1] if i + 1 < len(S) else TOTAL) - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    ty_ = 345
    e = pts.get("e", 0.0)
    if i == 0:
        text(c, 540, 360 if T >= 2 else 300, HOOK, 58, YEL, stroke=10)
        lab = STEPS.get(pts.get("mode", "bounce"), "SPRINGY STEPS")
        if t < 3.5: pill(c, lab, 1290, col=RED if lab != "SPRINGY STEPS" else PINK, size=50, k=1.0)
    elif i == 1:
        text(c, 540, ty_, "A SPRING IN YOUR HEEL", 62, YEL)
        if t > 0.6:
            tx, ty = pts["tendon"]
            k = ease((t - 0.6) / 0.3)
            arrow(c, (tx - 250, ty + 170), (tx - 40, ty + 20), YEL)
            text(c, tx - 260, ty + 230, "ACHILLES", 46 * (0.7 + 0.3 * k), YEL, stroke=8)
            text(c, tx - 260, ty + 282, "TENDON", 46 * (0.7 + 0.3 * k), YEL, stroke=8)
    elif i == 2:
        text(c, 540, ty_, "LAND ON YOUR TOES", 64, ORANGE)
        if e > 0.3: text(c, 540, 440, "IT STRETCHES", 60 * (0.8 + 0.2 * clamp((e - 0.3) / 0.2)), YEL)
        if "weight" in pts: text(c, pts["weight"][0] - 34, pts["weight"][1] + 60, "WEIGHT", 42, PINK, anchor="r")
        energy_meter(c, e)
    elif i == 3:
        text(c, 540, ty_, "PUSH OFF: IT SNAPS BACK", 58, CYAN)
        if t > 1.0: text(c, 540, 440, "~90% OF THE ENERGY BACK", 54 * (0.75 + 0.25 * ease((t - 1.0) / 0.3)), YEL)
        if "push" in pts: text(c, pts["push"][0] - 34, pts["push"][1] - 60, "PUSH", 44, CYAN, anchor="r")
        energy_meter(c, e)
        if 0.55 < t < 1.25:
            hx, hy = pts["heel"]
            burst(c, min(760, max(300, hx - 120)), min(1180, max(640, hy - 260)), clamp((t - 0.55) / 0.15), label="SNAP!", size=84, col=YEL, fill=CYAN)
    elif i == 4:
        if t < 2.1:
            text(c, 540, ty_, "THE CALF JUST HOLDS STEADY", 54, PINK)
            cx, cy = pts["calf"]
            text(c, cx - 30, cy, "CALF", 46, PINK, anchor="r")
            if t > 0.8: text(c, 540, 440, "CHEAP BOUNCE", 58, GREEN)
        else:
            k = ease((t - 2.1) / 0.3)
            text(c, 540, ty_, "KANGAROOS TOO!", 70 * (0.7 + 0.3 * k), YEL)
            if t > 2.9: text(c, 540, 440, "SAME SPRING TRICK", 56, GREEN)
            if t > 3.2:
                rx, ry = pts["rooT"]
                arrow(c, (rx - 170, ry - 110), (rx - 25, ry - 15), YEL); text(c, rx - 190, ry - 150, "TENDON", 44, YEL)
    elif i == 5:
        if t < L - 0.9:
            if t < 2.5:
                text(c, 540, ty_, "LEAP OUT..." if t < 0.7 else "...LEAP IN", 66, CYAN)
            else:
                burst(c, 540, 440, clamp((t - 2.5) / 0.2), label="I AIN'T NEVER RAN!", size=62, col=YEL, fill=PINK)
        else:
            text(c, 540, 360, HOOK, 58, YEL, stroke=10)
            pill(c, "SPRINGY STEPS", 1290, col=PINK, size=50)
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
