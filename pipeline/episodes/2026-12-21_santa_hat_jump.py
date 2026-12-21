# Episode 2026-12-21 (TREND PHYSICS #27): Santa hat jump — a Santa hat hangs from a doorway/ceiling and everyone takes
# turns jumping so their head lands inside it, cut on the beat ("jumping into the holidays"; many Reels Dec 6-19 2026).
# Signature: the hanging hat + the jump into it — in the voice ("Jump into Santa's hat!", hook + ending) and on screen.
# Physics: takeoff speed sets everything; gravity removes speed steadily; v = 0 at the top while gravity still pulls;
# half the airtime is spent in the top quarter of the jump; height and airtime do not depend on mass.
# 3D scene: pipeline/3d/episodes/2026-12-21_santa_hat_jump.js ; this file = the 2D UI layer + render calls.
# Usage (from a work dir holding voice_music.wav): python3 <this file> still 0.0 1.6 ... | video
import os, sys, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import render3d
from sbtt_ui import *

EP_JS = "episodes/2026-12-21_santa_hat_jump.js"
S = [0.0, 3.95, 8.82, 14.44, 18.45, 23.07]
TOTAL = 28.1
LOOP0 = TOTAL - 0.9
EP = 27
CAPS = [
    "Jump into *Santa's hat!* Why does your head *freeze* right inside it?",
    "Your legs *push the floor.* Then gravity *steals your speed.*",
    "At the very top, your speed hits *zero.* For an instant, you *hang.*",
    "You spend *half your airtime* in just the *top quarter* of the jump.",
    "Santa or a kid? Same *takeoff speed,* same *hang time.*",
    "Hang it where your head *peaks,* and... *jump into Santa's hat!*",
]
CTA_A, CTA_B = 0.42 * TOTAL, 0.58 * TOTAL


def hook(c, y):
    text(c, 540, y, "WHY DO YOU FREEZE", 72, WHITE, stroke=10)
    text(c, 540, y + 86, "IN SANTA'S HAT?", 80, YEL, stroke=11)


def pop(t, t0, d=0.3):
    return 0.8 + 0.2 * ease((t - t0) / d)


def label(c, p, s, col, dx=0, dy=0, size=46):
    text(c, min(880, max(200, p[0] + dx)), min(1300, max(530, p[1] + dy)), s, size, col, stroke=8)


def jumpin(c, k=1.0):
    text(c, 540, 1290, "JUMP IN!", 80 * (0.7 + 0.3 * ease(k)), WHITE, stroke=11)


def ui_frame(img, pts, T):
    i = max(j for j in range(len(S)) if S[j] <= T); t = T - S[i]
    bg = np.empty((H, W, 4), np.uint8); bg[..., :3] = img; bg[..., 3] = 255
    fr = Frame(bg); c = fr.c
    y1, y2 = 372, 456
    if i == 0:
        hook(c, 330 if T < 2 else 372)
        if pts.get("pop"): jumpin(c)
        if pts.get("freeze"): text(c, 540, 1290, "FROZEN?!", 76 * pop(T, 1.95), CYAN, stroke=11)
    elif i == 1:
        if t < 1.75:
            text(c, 540, y1, "LEGS PUSH", 74, WHITE); text(c, 540, y2, "THE FLOOR", 74, YEL)
        elif t < 2.7:
            text(c, 540, y1, "TAKEOFF!", 84 * pop(t, 1.75), GREEN)
        else:
            text(c, 540, y1, "GRAVITY STEALS", 70 * pop(t, 2.7), WHITE); text(c, 540, y2, "YOUR SPEED", 74 * pop(t, 2.7), PINK)
        if "v" in pts: label(c, pts["v"], "SPEED", GREEN, dy=34, size=44)
        if "g" in pts: label(c, pts["g"], "GRAVITY", PINK, dy=-20, size=44)
    elif i == 2:
        fall = t >= 4.75
        if fall:
            text(c, 540, y1, "THEN DOWN!", 80 * pop(t, 4.75), WHITE)
        elif pts.get("zero"):
            text(c, 540, y1, "SPEED = 0", 92 * pop(t, 1.85), CYAN, stroke=11)
            if t > 2.4: text(c, 540, y2 + 4, "GRAVITY: STILL ON", 58 * pop(t, 2.4), PINK)
        else:
            text(c, 540, y1, "SLOWER...", 78, WHITE)
        label(c, pts["v"], "SPEED: 0" if pts["zero"] and not fall else "SPEED", CYAN if pts["zero"] and not fall else GREEN, dy=24, size=44)
        label(c, pts["g"], "GRAVITY", PINK, dy=24, size=44)
    elif i == 3:
        text(c, 540, y1, "SAME TIME STEPS", 66, WHITE)
        if pts.get("band"): text(c, 540, y2, "TOP 1/4 OF THE JUMP", 60 * pop(t, 1.7), YEL)
        # airtime bar: 25 % going up, 50 % in the top quarter, 25 % coming down
        x0, w, y, h = 150, 780, 1205, 58
        rrect(c, x0, y - h / 2, w, h, 29); src(c, (0.06, 0.03, 0.12, 0.8)); c.fill_preserve(); c.set_line_width(5); src(c, WHITE); c.stroke()
        xk = w * pts["k"]
        c.save(); rrect(c, x0 + 4, y - h / 2 + 4, w - 8, h - 8, 25); c.clip()
        for a, b, col in ((0, .25, PURPLE), (.25, .75, YEL), (.75, 1, PURPLE)):
            bb = min(b * w, xk)
            if bb > a * w: c.rectangle(x0 + a * w, y - h / 2, bb - a * w, h); src(c, col); c.fill()
        c.restore()
        text(c, 540, y, "HALF THE AIRTIME" if pts.get("band") else "AIRTIME", 36, WHITE, stroke=7)
    elif i == 4:
        text(c, 540, y1, "SAME TAKEOFF SPEED", 64, WHITE)
        if t > 2.0: text(c, 540, y2, "= SAME HANG TIME", 66 * pop(t, 2.0), YEL)
        if pts["r"] > 0.75: label(c, pts["mid"], "SAME HEIGHT", YEL, dy=62, size=48)
    else:
        if T < 26.2:
            text(c, 540, y1, "HANG IT AT", 72, WHITE); text(c, 540, y2, "YOUR HEAD'S PEAK", 68, YEL)
        elif T < LOOP0:
            text(c, 540, y1, "AND...", 84, PINK)
        else:
            hook(c, 330)
        if pts.get("pop"): jumpin(c, (T - LOOP0 + 0.02) / 0.2)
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
